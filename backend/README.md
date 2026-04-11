# SolaraEPC — Backend API

Express + MongoDB + Passport backend with access/refresh token auth and Google OAuth 2.0.

---

## Folder Structure

```
backend/
├── config/
│   ├── db.js              # Mongoose connection
│   └── passport.js        # Google OAuth strategy
├── controllers/
│   ├── auth.controller.js # signup, login, refresh, logout
│   └── user.controller.js # getMe, updateMe
├── middleware/
│   ├── protect.js         # JWT guard + role-based access
│   └── rateLimiter.js     # express-rate-limit configs
├── models/
│   ├── user.model.js      # User schema (bcrypt, toSafeObject)
│   └── refreshToken.model.js # Refresh tokens with TTL
├── routes/
│   ├── auth.routes.js     # /api/auth/*
│   └── user.routes.js     # /api/user/*
├── utils/
│   └── jwt.utils.js       # generate/verify tokens, cookie helpers
├── .env.example
├── package.json
└── server.js
```

---

## Setup

```bash
cd backend
npm install
cp .env.example .env   # fill in your secrets
npm run dev
```

---

## Environment Variables

| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_ACCESS_SECRET` | Secret for signing access tokens |
| `JWT_REFRESH_SECRET` | Secret for signing refresh tokens |
| `JWT_ACCESS_EXPIRES` | Access token lifetime (default `15m`) |
| `JWT_REFRESH_EXPIRES` | Refresh token lifetime (default `7d`) |
| `GOOGLE_CLIENT_ID` | From Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | From Google Cloud Console |
| `GOOGLE_CALLBACK_URL` | Must match Google Console (`/api/auth/google/callback`) |
| `CLIENT_URL` | Your frontend URL for CORS & redirects |

---

## API Endpoints

### Auth — `/api/auth`

| Method | Path | Body | Description |
|---|---|---|---|
| POST | `/signup` | `{ name, email, password }` | Register new user |
| POST | `/login` | `{ email, password }` | Login, returns access token |
| POST | `/refresh` | — (cookie) | Silent refresh — returns new access token |
| POST | `/logout` | — (cookie) | Revoke current device's refresh token |
| POST | `/logout-all` | — | Revoke all devices (requires Bearer token) |
| GET | `/google` | — | Redirect to Google consent screen |
| GET | `/google/callback` | — | OAuth callback → redirect to frontend |

### User — `/api/user` *(all protected)*

| Method | Path | Description |
|---|---|---|
| GET | `/me` | Get own profile |
| PUT | `/me` | Update name / avatar |

---

## Token Strategy

```
Frontend                              Backend
   │                                     │
   │  POST /login { email, password }    │
   │ ──────────────────────────────────► │
   │                                     │  generates accessToken (15m)
   │                                     │  generates refreshToken (7d)
   │  { token: accessToken, user }       │  saves refreshToken to DB
   │ ◄────────────────────────────────── │  sets refreshToken as HttpOnly cookie
   │                                     │
   │  Authorization: Bearer <accessToken>│
   │ ──────────────────────────────────► │  all protected routes
   │                                     │
   │  POST /refresh  (cookie auto-sent)  │
   │ ──────────────────────────────────► │  verifies cookie token
   │  { token: newAccessToken }          │  rotates — deletes old, issues new
   │ ◄────────────────────────────────── │
```

**Key security choices:**
- Refresh token lives in `HttpOnly` cookie — invisible to JavaScript (XSS-safe)
- Refresh tokens stored in DB → can be individually revoked on logout
- Token rotation on every refresh → compromised refresh tokens self-invalidate
- Bcrypt with 12 salt rounds for passwords
- Rate limiting on auth endpoints (10 req / 15 min)
- Helmet for HTTP security headers

---

## Google OAuth Flow

1. Frontend opens `http://localhost:5000/api/auth/google`
2. Passport redirects user to Google
3. User consents → Google calls `/api/auth/google/callback`
4. Passport creates/links user in DB
5. Backend redirects to `CLIENT_URL/auth/callback?token=<accessToken>`
6. **Frontend** reads the token from the URL once, stores in React state (not localStorage), then clears the URL

---

## Frontend Integration Notes

Add a `/auth/callback` route in your React app:

```jsx
// src/pages/AuthCallback.jsx
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function AuthCallback() {
  const navigate = useNavigate();
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    if (token) {
      // Store in memory / context — not localStorage
      sessionStorage.setItem("token", token);
      window.history.replaceState({}, "", "/dashboard");
      navigate("/dashboard");
    } else {
      navigate("/login?error=oauth_failed");
    }
  }, []);
  return <p>Signing you in…</p>;
}
```

For silent refresh, call `POST /api/auth/refresh` (with `credentials: "include"`) before your access token expires.
