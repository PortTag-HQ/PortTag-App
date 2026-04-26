# PortTag — Mobile App PRD

## Overview
PortTag is a React Native Expo (SDK 54) mobile app that pairs with a Bluetooth tracker product. It lets owners register tags, track them on a map, and connect with finders via private in-app messaging when items are lost.

## Stack
- **Frontend:** Expo Router, React Native, TypeScript, Ionicons, react-native-webview, expo-location, expo-secure-store
- **Backend:** FastAPI, Motor (async MongoDB), bcrypt, PyJWT
- **Database:** MongoDB (collections: users, tags, conversations, messages)
- **Auth:** Custom email/password JWT (Bearer tokens), 30-day expiry

## Screens
1. **Home (`/`)** — PortTag logo hero, conditional buttons based on auth state
2. **Track (`/track`)** — Top-down map (Leaflet/OpenStreetMap via WebView+iframe) showing PortTag pin with signal strength, distance, and "Play sound" button. Falls back to demo location if GPS denied.
3. **Setup (`/setup`)** — 4-step setup guide
4. **Help & Support (`/help`)** — 9-item FAQ accordion + email contact card
5. **Auth (`/auth`)** — Login / Signup combo screen
6. **My Tags (`/tags`)** — List of user's registered tags with auto-generated PT-XXXXXX codes; modal to add new tag
7. **Found (`/found`)** — Finder enters a tag code + message → starts chat with owner
8. **Messages list (`/messages`)** — Inbox of conversations
9. **Chat thread (`/messages/[id]`)** — Real-time-ish chat (5s polling) with message bubbles

## Backend endpoints (all under `/api`)
- `POST /auth/register`, `POST /auth/login`, `GET /auth/me`
- `GET /tags`, `POST /tags`
- `POST /found`
- `GET /conversations`, `GET /conversations/{id}`
- `GET /conversations/{id}/messages`, `POST /conversations/{id}/messages`

## Test users
See `/app/memory/test_credentials.md`.

## Privacy
- Email addresses are never returned in conversations or messages — only display names
- Owner's tag code becomes the only identifier finders use
- All conversation endpoints validate user is participant before returning data (403 otherwise)
