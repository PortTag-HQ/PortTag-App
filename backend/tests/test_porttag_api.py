"""Backend API tests for PortTag messaging app."""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ["EXPO_PUBLIC_BACKEND_URL"].rstrip("/") if os.environ.get("EXPO_PUBLIC_BACKEND_URL") else None
if not BASE_URL:
    # fallback to frontend env
    from pathlib import Path
    env = Path("/app/frontend/.env").read_text()
    for line in env.splitlines():
        if line.startswith("EXPO_PUBLIC_BACKEND_URL="):
            BASE_URL = line.split("=", 1)[1].strip().strip('"').rstrip("/")
            break

API = f"{BASE_URL}/api"
ALICE = {"email": "alice@test.com", "password": "alice123"}
BOB = {"email": "bob@test.com", "password": "bob12345"}


# ---- helpers ----
def _login(creds):
    r = requests.post(f"{API}/auth/login", json=creds, timeout=20)
    assert r.status_code == 200, f"login failed: {r.status_code} {r.text}"
    return r.json()


@pytest.fixture(scope="module")
def alice_auth():
    return _login(ALICE)


@pytest.fixture(scope="module")
def bob_auth():
    return _login(BOB)


def _h(auth):
    return {"Authorization": f"Bearer {auth['token']}", "Content-Type": "application/json"}


# ---- health ----
def test_health():
    r = requests.get(f"{API}/", timeout=15)
    assert r.status_code == 200
    assert r.json().get("ok") is True


# ---- auth ----
class TestAuth:
    def test_register_new_user(self):
        email = f"TEST_{uuid.uuid4().hex[:8]}@example.com"
        r = requests.post(f"{API}/auth/register", json={
            "email": email, "password": "secret123", "display_name": "Tester"
        }, timeout=20)
        assert r.status_code == 200, r.text
        body = r.json()
        assert "token" in body and isinstance(body["token"], str) and len(body["token"]) > 10
        assert body["user"]["email"] == email.lower()
        assert body["user"]["display_name"] == "Tester"
        assert "id" in body["user"]

    def test_register_duplicate_email(self, alice_auth):
        r = requests.post(f"{API}/auth/register", json={
            "email": "alice@test.com", "password": "alice123", "display_name": "Alice2"
        }, timeout=20)
        assert r.status_code == 400

    def test_login_alice(self, alice_auth):
        assert alice_auth["user"]["email"] == "alice@test.com"
        assert alice_auth["user"]["display_name"] == "Alice"

    def test_login_invalid_password(self):
        r = requests.post(f"{API}/auth/login", json={"email": "alice@test.com", "password": "wrong"}, timeout=20)
        assert r.status_code == 401

    def test_me_with_token(self, alice_auth):
        r = requests.get(f"{API}/auth/me", headers=_h(alice_auth), timeout=15)
        assert r.status_code == 200
        body = r.json()
        assert body["email"] == "alice@test.com"
        assert "password_hash" not in body

    def test_me_without_token(self):
        r = requests.get(f"{API}/auth/me", timeout=15)
        assert r.status_code == 401

    def test_me_invalid_token(self):
        r = requests.get(f"{API}/auth/me", headers={"Authorization": "Bearer garbage"}, timeout=15)
        assert r.status_code == 401


# ---- tags ----
class TestTags:
    def test_create_tag_and_persist(self, alice_auth):
        name = f"TEST_Tag_{uuid.uuid4().hex[:6]}"
        r = requests.post(f"{API}/tags", headers=_h(alice_auth), json={"name": name}, timeout=15)
        assert r.status_code == 200, r.text
        tag = r.json()
        assert tag["name"] == name
        assert tag["code"].startswith("PT-") and len(tag["code"]) == 9
        # verify persisted via list
        r2 = requests.get(f"{API}/tags", headers=_h(alice_auth), timeout=15)
        assert r2.status_code == 200
        codes = [t["code"] for t in r2.json()]
        assert tag["code"] in codes

    def test_list_tags_only_owner(self, alice_auth, bob_auth):
        a = requests.get(f"{API}/tags", headers=_h(alice_auth), timeout=15).json()
        b = requests.get(f"{API}/tags", headers=_h(bob_auth), timeout=15).json()
        a_codes = {t["code"] for t in a}
        b_codes = {t["code"] for t in b}
        # Alice owns PT-KH6W9I; Bob should not see it
        assert "PT-KH6W9I" in a_codes
        assert "PT-KH6W9I" not in b_codes

    def test_create_tag_unauth(self):
        r = requests.post(f"{API}/tags", json={"name": "x"}, timeout=15)
        assert r.status_code == 401


# ---- found / conversations ----
class TestFoundAndMessaging:
    def test_found_invalid_code(self, bob_auth):
        r = requests.post(f"{API}/found", headers=_h(bob_auth),
                          json={"tag_code": "PT-NOPE99", "message": "hi"}, timeout=15)
        assert r.status_code == 404

    def test_found_own_tag_rejected(self, alice_auth):
        r = requests.post(f"{API}/found", headers=_h(alice_auth),
                          json={"tag_code": "PT-KH6W9I", "message": "this is mine"}, timeout=15)
        assert r.status_code == 400

    def test_found_creates_or_reuses_conversation(self, bob_auth):
        r = requests.post(f"{API}/found", headers=_h(bob_auth),
                          json={"tag_code": "PT-KH6W9I", "message": "TEST_hello from finder"}, timeout=20)
        assert r.status_code == 200, r.text
        conv = r.json()
        assert conv["tag_code"] == "PT-KH6W9I"
        assert conv["your_role"] == "finder"
        assert conv["other_party_name"] == "Alice"
        assert "id" in conv

    def test_list_conversations_both_sides(self, alice_auth, bob_auth):
        a = requests.get(f"{API}/conversations", headers=_h(alice_auth), timeout=15).json()
        b = requests.get(f"{API}/conversations", headers=_h(bob_auth), timeout=15).json()
        assert any(c["tag_code"] == "PT-KH6W9I" and c["your_role"] == "owner" for c in a)
        assert any(c["tag_code"] == "PT-KH6W9I" and c["your_role"] == "finder" for c in b)

    def test_messages_flow(self, alice_auth, bob_auth):
        # Get bob's conversation
        b_convs = requests.get(f"{API}/conversations", headers=_h(bob_auth), timeout=15).json()
        conv = next(c for c in b_convs if c["tag_code"] == "PT-KH6W9I")
        cid = conv["id"]

        # Bob lists messages
        r = requests.get(f"{API}/conversations/{cid}/messages", headers=_h(bob_auth), timeout=15)
        assert r.status_code == 200
        msgs_before = r.json()
        assert isinstance(msgs_before, list)
        # ordered ascending
        if len(msgs_before) >= 2:
            assert msgs_before[0]["created_at"] <= msgs_before[-1]["created_at"]

        # Bob sends a new message
        text = f"TEST_msg_{uuid.uuid4().hex[:6]}"
        r2 = requests.post(f"{API}/conversations/{cid}/messages", headers=_h(bob_auth),
                           json={"text": text}, timeout=15)
        assert r2.status_code == 200, r2.text
        new_msg = r2.json()
        assert new_msg["text"] == text
        assert new_msg["sender_name"] == "Bob"

        # Alice can read it
        r3 = requests.get(f"{API}/conversations/{cid}/messages", headers=_h(alice_auth), timeout=15)
        assert r3.status_code == 200
        assert any(m["text"] == text for m in r3.json())

        # Conversation last_message updated
        r4 = requests.get(f"{API}/conversations/{cid}", headers=_h(alice_auth), timeout=15)
        assert r4.status_code == 200
        assert r4.json()["last_message"] == text

    def test_non_participant_forbidden(self, alice_auth, bob_auth):
        # create new user
        email = f"TEST_outsider_{uuid.uuid4().hex[:6]}@example.com"
        reg = requests.post(f"{API}/auth/register", json={
            "email": email, "password": "secret123", "display_name": "Outsider"
        }, timeout=15).json()
        out_h = {"Authorization": f"Bearer {reg['token']}"}

        b_convs = requests.get(f"{API}/conversations", headers=_h(bob_auth), timeout=15).json()
        cid = b_convs[0]["id"]

        r = requests.get(f"{API}/conversations/{cid}/messages", headers=out_h, timeout=15)
        assert r.status_code == 403

        r2 = requests.post(f"{API}/conversations/{cid}/messages",
                           headers={**out_h, "Content-Type": "application/json"},
                           json={"text": "intrude"}, timeout=15)
        assert r2.status_code == 403
