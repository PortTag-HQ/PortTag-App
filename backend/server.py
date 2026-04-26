from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

import os
import uuid
import logging
import secrets
import string
from datetime import datetime, timezone, timedelta
from typing import List, Optional

import bcrypt
import jwt
from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr

# ----- Setup -----
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("porttag")

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

JWT_SECRET = os.environ["JWT_SECRET"]
JWT_ALGO = "HS256"
ACCESS_TOKEN_TTL_DAYS = 30  # mobile = long-lived

app = FastAPI(title="PortTag API")
api = APIRouter(prefix="/api")
bearer_scheme = HTTPBearer(auto_error=False)


# ----- Helpers -----
def hash_password(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()


def verify_password(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode(), hashed.encode())
    except Exception:
        return False


def create_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=ACCESS_TOKEN_TTL_DAYS),
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGO)


def gen_tag_code() -> str:
    # 6-char uppercase + digits, easy to print/read e.g. PT-A4F9X2
    alphabet = string.ascii_uppercase + string.digits
    return "PT-" + "".join(secrets.choice(alphabet) for _ in range(6))


async def get_current_user(
    creds: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
) -> dict:
    if creds is None or not creds.credentials:
        raise HTTPException(401, "Not authenticated")
    try:
        payload = jwt.decode(creds.credentials, JWT_SECRET, algorithms=[JWT_ALGO])
    except jwt.ExpiredSignatureError:
        raise HTTPException(401, "Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Invalid token")
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(401, "Invalid token")
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "password_hash": 0})
    if not user:
        raise HTTPException(401, "User not found")
    return user


# ----- Models -----
class SignupIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=100)
    display_name: str = Field(min_length=1, max_length=50)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class AuthOut(BaseModel):
    token: str
    user: dict


class UserOut(BaseModel):
    id: str
    email: str
    display_name: str


class TagCreate(BaseModel):
    name: str = Field(min_length=1, max_length=50)


class TagUpdate(BaseModel):
    name: str = Field(min_length=1, max_length=50)


class TagOut(BaseModel):
    id: str
    code: str
    name: str
    created_at: datetime


class FoundIn(BaseModel):
    tag_code: str
    message: str = Field(min_length=1, max_length=1000)


class MessageIn(BaseModel):
    text: str = Field(min_length=1, max_length=2000)


class MessageOut(BaseModel):
    id: str
    conversation_id: str
    sender_id: str
    sender_name: str
    text: str
    created_at: datetime


class ConversationOut(BaseModel):
    id: str
    tag_code: str
    tag_name: str
    owner_id: str
    owner_name: str
    finder_id: str
    finder_name: str
    last_message: Optional[str] = None
    last_message_at: Optional[datetime] = None
    created_at: datetime
    other_party_name: str
    your_role: str  # "owner" or "finder"


# ----- Auth endpoints -----
@api.post("/auth/register", response_model=AuthOut)
async def register(body: SignupIn):
    email = body.email.lower().strip()
    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(400, "An account with this email already exists")
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "email": email,
        "display_name": body.display_name.strip(),
        "password_hash": hash_password(body.password),
        "created_at": datetime.now(timezone.utc),
    }
    await db.users.insert_one(user_doc)
    token = create_token(user_id)
    return {
        "token": token,
        "user": {
            "id": user_id,
            "email": email,
            "display_name": user_doc["display_name"],
        },
    }


@api.post("/auth/login", response_model=AuthOut)
async def login(body: LoginIn):
    email = body.email.lower().strip()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(401, "Invalid email or password")
    token = create_token(user["id"])
    return {
        "token": token,
        "user": {
            "id": user["id"],
            "email": user["email"],
            "display_name": user["display_name"],
        },
    }


@api.get("/auth/me", response_model=UserOut)
async def me(user: dict = Depends(get_current_user)):
    return {
        "id": user["id"],
        "email": user["email"],
        "display_name": user["display_name"],
    }


# ----- Tags endpoints -----
@api.post("/tags", response_model=TagOut)
async def create_tag(body: TagCreate, user: dict = Depends(get_current_user)):
    # generate unique code
    for _ in range(6):
        code = gen_tag_code()
        if not await db.tags.find_one({"code": code}):
            break
    else:
        raise HTTPException(500, "Could not generate unique code")
    tag = {
        "id": str(uuid.uuid4()),
        "code": code,
        "name": body.name.strip(),
        "owner_id": user["id"],
        "created_at": datetime.now(timezone.utc),
    }
    await db.tags.insert_one(tag)
    return {
        "id": tag["id"],
        "code": tag["code"],
        "name": tag["name"],
        "created_at": tag["created_at"],
    }


@api.get("/tags", response_model=List[TagOut])
async def list_tags(user: dict = Depends(get_current_user)):
    cursor = db.tags.find({"owner_id": user["id"]}, {"_id": 0}).sort("created_at", -1)
    tags = await cursor.to_list(200)
    return [
        {
            "id": t["id"],
            "code": t["code"],
            "name": t["name"],
            "created_at": t["created_at"],
        }
        for t in tags
    ]


@api.patch("/tags/{tag_id}", response_model=TagOut)
async def update_tag(
    tag_id: str, body: TagUpdate, user: dict = Depends(get_current_user)
):
    tag = await db.tags.find_one({"id": tag_id}, {"_id": 0})
    if not tag:
        raise HTTPException(404, "Tag not found")
    if tag["owner_id"] != user["id"]:
        raise HTTPException(403, "Not your tag")
    new_name = body.name.strip()
    await db.tags.update_one({"id": tag_id}, {"$set": {"name": new_name}})
    # Keep conversation snapshots in sync so chats show the new name
    await db.conversations.update_many(
        {"tag_id": tag_id}, {"$set": {"tag_name": new_name}}
    )
    return {
        "id": tag["id"],
        "code": tag["code"],
        "name": new_name,
        "created_at": tag["created_at"],
    }


@api.delete("/tags/{tag_id}")
async def delete_tag(tag_id: str, user: dict = Depends(get_current_user)):
    tag = await db.tags.find_one({"id": tag_id}, {"_id": 0})
    if not tag:
        raise HTTPException(404, "Tag not found")
    if tag["owner_id"] != user["id"]:
        raise HTTPException(403, "Not your tag")
    await db.tags.delete_one({"id": tag_id})
    return {"ok": True}


# ----- Found / Conversation endpoints -----
@api.post("/found", response_model=ConversationOut)
async def report_found(body: FoundIn, user: dict = Depends(get_current_user)):
    code = body.tag_code.strip().upper()
    tag = await db.tags.find_one({"code": code}, {"_id": 0})
    if not tag:
        raise HTTPException(404, "No PortTag found with that code")
    if tag["owner_id"] == user["id"]:
        raise HTTPException(400, "This is your own PortTag")

    # Re-use existing conversation if one exists between this finder and tag
    existing = await db.conversations.find_one(
        {"tag_id": tag["id"], "finder_id": user["id"]}, {"_id": 0}
    )
    if existing:
        conv_id = existing["id"]
    else:
        owner = await db.users.find_one({"id": tag["owner_id"]}, {"_id": 0})
        if not owner:
            raise HTTPException(404, "Owner not found")
        conv_id = str(uuid.uuid4())
        conv_doc = {
            "id": conv_id,
            "tag_id": tag["id"],
            "tag_code": tag["code"],
            "tag_name": tag["name"],
            "owner_id": tag["owner_id"],
            "owner_name": owner["display_name"],
            "finder_id": user["id"],
            "finder_name": user["display_name"],
            "created_at": datetime.now(timezone.utc),
            "last_message": None,
            "last_message_at": None,
        }
        await db.conversations.insert_one(conv_doc)
        existing = conv_doc

    # Send the first message
    msg = {
        "id": str(uuid.uuid4()),
        "conversation_id": conv_id,
        "sender_id": user["id"],
        "sender_name": user["display_name"],
        "text": body.message.strip(),
        "created_at": datetime.now(timezone.utc),
    }
    await db.messages.insert_one(msg)
    await db.conversations.update_one(
        {"id": conv_id},
        {"$set": {"last_message": msg["text"], "last_message_at": msg["created_at"]}},
    )

    conv = await db.conversations.find_one({"id": conv_id}, {"_id": 0})
    return _conversation_view(conv, user["id"])


def _conversation_view(conv: dict, my_id: str) -> dict:
    is_owner = conv["owner_id"] == my_id
    return {
        "id": conv["id"],
        "tag_code": conv["tag_code"],
        "tag_name": conv["tag_name"],
        "owner_id": conv["owner_id"],
        "owner_name": conv["owner_name"],
        "finder_id": conv["finder_id"],
        "finder_name": conv["finder_name"],
        "last_message": conv.get("last_message"),
        "last_message_at": conv.get("last_message_at"),
        "created_at": conv["created_at"],
        "other_party_name": conv["finder_name"] if is_owner else conv["owner_name"],
        "your_role": "owner" if is_owner else "finder",
    }


@api.get("/conversations", response_model=List[ConversationOut])
async def list_conversations(user: dict = Depends(get_current_user)):
    cursor = (
        db.conversations.find(
            {"$or": [{"owner_id": user["id"]}, {"finder_id": user["id"]}]},
            {"_id": 0},
        )
        .sort("last_message_at", -1)
    )
    convs = await cursor.to_list(200)
    return [_conversation_view(c, user["id"]) for c in convs]


@api.get("/conversations/{conv_id}", response_model=ConversationOut)
async def get_conversation(conv_id: str, user: dict = Depends(get_current_user)):
    conv = await db.conversations.find_one({"id": conv_id}, {"_id": 0})
    if not conv:
        raise HTTPException(404, "Conversation not found")
    if user["id"] not in (conv["owner_id"], conv["finder_id"]):
        raise HTTPException(403, "Not your conversation")
    return _conversation_view(conv, user["id"])


@api.get("/conversations/{conv_id}/messages", response_model=List[MessageOut])
async def list_messages(conv_id: str, user: dict = Depends(get_current_user)):
    conv = await db.conversations.find_one({"id": conv_id}, {"_id": 0})
    if not conv:
        raise HTTPException(404, "Conversation not found")
    if user["id"] not in (conv["owner_id"], conv["finder_id"]):
        raise HTTPException(403, "Not your conversation")
    cursor = db.messages.find({"conversation_id": conv_id}, {"_id": 0}).sort(
        "created_at", 1
    )
    msgs = await cursor.to_list(2000)
    return [
        {
            "id": m["id"],
            "conversation_id": m["conversation_id"],
            "sender_id": m["sender_id"],
            "sender_name": m["sender_name"],
            "text": m["text"],
            "created_at": m["created_at"],
        }
        for m in msgs
    ]


@api.post("/conversations/{conv_id}/messages", response_model=MessageOut)
async def send_message(
    conv_id: str, body: MessageIn, user: dict = Depends(get_current_user)
):
    conv = await db.conversations.find_one({"id": conv_id}, {"_id": 0})
    if not conv:
        raise HTTPException(404, "Conversation not found")
    if user["id"] not in (conv["owner_id"], conv["finder_id"]):
        raise HTTPException(403, "Not your conversation")
    msg = {
        "id": str(uuid.uuid4()),
        "conversation_id": conv_id,
        "sender_id": user["id"],
        "sender_name": user["display_name"],
        "text": body.text.strip(),
        "created_at": datetime.now(timezone.utc),
    }
    await db.messages.insert_one(msg)
    await db.conversations.update_one(
        {"id": conv_id},
        {"$set": {"last_message": msg["text"], "last_message_at": msg["created_at"]}},
    )
    return {
        "id": msg["id"],
        "conversation_id": msg["conversation_id"],
        "sender_id": msg["sender_id"],
        "sender_name": msg["sender_name"],
        "text": msg["text"],
        "created_at": msg["created_at"],
    }


# ----- Health -----
@api.get("/")
async def root():
    return {"ok": True, "app": "PortTag"}


# ----- App startup / wiring -----
@app.on_event("startup")
async def on_start():
    await db.users.create_index("email", unique=True)
    await db.users.create_index("id", unique=True)
    await db.tags.create_index("code", unique=True)
    await db.tags.create_index("owner_id")
    await db.conversations.create_index([("owner_id", 1), ("last_message_at", -1)])
    await db.conversations.create_index([("finder_id", 1), ("last_message_at", -1)])
    await db.messages.create_index([("conversation_id", 1), ("created_at", 1)])
    logger.info("PortTag API ready")


@app.on_event("shutdown")
async def on_stop():
    client.close()


app.include_router(api)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)
