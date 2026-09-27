# Unpack AI — MVP

A full-stack app that explains complex text at a chosen level (Beginner / Intermediate / Developer / Expert) and purpose (General Understanding / Study / Interview Preparation / Project Learning), with auth, history, and a saved-terms glossary.

**Stack:** React (Vite) · Node.js + Express · PostgreSQL · JWT auth · swappable AI provider (Claude, OpenAI, or Gemini)

## 1. Set up the database

```bash
createdb unpack_ai          # or create it however you normally manage Postgres
cd server
cp .env.example .env        # fill in DATABASE_URL, JWT_SECRET, and your AI provider key
npm install
npm run migrate             # applies src/db/schema.sql
```

## 2. Run the backend

```bash
cd server
npm run dev                 # http://localhost:5000
```

## 3. Run the frontend

```bash
cd client
cp .env.example .env        # VITE_API_URL should point at your backend
npm install
npm run dev                 # http://localhost:5173
```

## Choosing / swapping the AI provider

Everything AI-related lives in `server/src/services/ai/`:
- `index.js` builds the prompt, picks a provider based on `AI_PROVIDER` in `.env` (`claude`, `openai`, or `gemini`), and validates the JSON shape that comes back.
- `providers/claudeProvider.js`, `providers/openaiProvider.js`, and `providers/geminiProvider.js` each just take a prompt and return raw text — that's the whole interface.

To swap providers: set `AI_PROVIDER=gemini` (or `claude`/`openai`) and the matching API key in `server/.env`. No other file needs to change. Since you're using Gemini, set:
```
AI_PROVIDER=gemini
GEMINI_API_KEY=your-key-here
GEMINI_MODEL=gemini-2.0-flash
```
To add a fourth provider later, drop a new file in `providers/` with the same `(systemPrompt, userPrompt) => text` shape and add one `if` branch in `index.js`.

## Project structure

```
server/
  src/
    config/db.js            Postgres connection pool
    db/schema.sql           Table definitions (users, explanations, saved_terms)
    middleware/auth.js       JWT verification
    services/ai/             Prompt building + provider abstraction
    controllers/              Route handlers
    routes/                   Express routers
client/
  src/
    api/client.js            Axios instance with JWT attached
    context/AuthContext.jsx  Auth state (register/login/logout)
    pages/                   Login, Register, Workspace, History, SavedTerms
    components/               ExplanationForm, ExplanationResult, Navbar
```

## API summary

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | /api/auth/register | – | Create account |
| POST | /api/auth/login | – | Log in |
| GET | /api/auth/me | JWT | Current user |
| POST | /api/explanations | JWT | Submit text, get AI explanation, auto-saved |
| GET | /api/explanations | JWT | Paginated history |
| GET | /api/explanations/:id | JWT | One explanation |
| DELETE | /api/explanations/:id | JWT | Delete (ownership-checked) |
| POST | /api/saved-terms | JWT | Save a jargon term |
| GET | /api/saved-terms | JWT | List saved terms |
| DELETE | /api/saved-terms/:id | JWT | Delete a saved term |

## Not included yet (intentionally out of MVP scope)

PDF/document upload, embeddings/RAG, Redis caching, analytics — these are called out as future scope in the project's own design doc, and the AI service layer and schema are structured so they can be added without a rewrite (e.g. `saved_terms.explanation_id` is already nullable to support terms saved outside an explanation later).
