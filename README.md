# Polling System (JWT + MongoDB)

Full-stack polling app built with:
- Frontend: React (Vite), Tailwind CSS, JavaScript/JSX, React Router v6
- Backend: Node.js, Express, MongoDB (Mongoose), JWT, bcryptjs

## Prerequisites

- Node.js 18+
- npm 9+
- MongoDB running locally on `mongodb://localhost:27017`

## Project Structure

- `client/` -> React app
- `server/` -> Express API

## 1) Server Setup

```bash
cd server
npm install
```

Create or verify `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/polling
JWT_SECRET=your_super_secret_key_here
```

Run server:

```bash
npm run dev
```

Expected log:
- `MongoDB connected`
- `Server running on port 5000`

## 2) Client Setup

```bash
cd client
npm install
npm run dev
```

Open app at:
- `http://localhost:5173`

If `5173` is busy, Vite will use a different port.

## 3) Quick API Testing (curl examples)

Base URL:

```text
http://localhost:5000
```

### Register

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "email": "john@example.com",
    "password": "secret123"
  }'
```

### Login (save token)

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "secret123"
  }'
```

Copy `token` from response and set it in your shell as `TOKEN`.

### Get Current User

```bash
curl http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer TOKEN"
```

### Create Poll

```bash
curl -X POST http://localhost:5000/api/polls \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "question": "What is your favorite framework?",
    "options": ["React", "Vue", "Angular"],
    "showResultsImmediately": true
  }'
```

Save returned `_id` as `POLL_ID` and `joinCode` as `JOIN_CODE`.

### Get My Polls

```bash
curl http://localhost:5000/api/polls/my \
  -H "Authorization: Bearer TOKEN"
```

### Join Poll by Code

```bash
curl http://localhost:5000/api/polls/join/JOIN_CODE \
  -H "Authorization: Bearer TOKEN"
```

### Cast Vote

```bash
curl -X POST http://localhost:5000/api/polls/POLL_ID/vote \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "optionIndex": 1,
    "anonymous": false
  }'
```

### Get Results

```bash
curl http://localhost:5000/api/polls/POLL_ID/results \
  -H "Authorization: Bearer TOKEN"
```

### Reveal Results (creator only)

```bash
curl -X PATCH http://localhost:5000/api/polls/POLL_ID/reveal \
  -H "Authorization: Bearer TOKEN"
```

### Delete Poll (creator only)

```bash
curl -X DELETE http://localhost:5000/api/polls/POLL_ID \
  -H "Authorization: Bearer TOKEN"
```

## 4) Common Errors

- `No token provided` -> Missing `Authorization: Bearer TOKEN`
- `Invalid or expired token` -> Login again and use new token
- `You have already voted on this poll` -> One vote per user per poll
- `Results not revealed yet` -> Creator must reveal when `showResultsImmediately=false`

## 5) Notes

- This project uses JavaScript and JSX only (no TypeScript/TSX).
- Frontend uses native `fetch` only (no axios).
- Poll join codes are 6-char uppercase alphanumeric values.
