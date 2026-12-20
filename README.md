# cyberqalqon
Learn cybersecurity and AI's more deeper

> **Start here:** the full product concept — vision, audience, core loop,
> design language and architecture — lives in **[CONCEPT.md](CONCEPT.md)**.
>
> **Data model:** the full database entity-relationship diagram lives in
> **[ERD.md](ERD.md)**.
>
> **Competitive research:** how HackerRank, KEP.uz, RoboContest and cp.uz
> compare, plus the prioritised roadmap and what shipped from it — see
> **[RESEARCH.md](RESEARCH.md)**.
>
> **Code judge:** why this app never executes submitted code, and what a safe
> judge would require — see **[CODE_JUDGE.md](CODE_JUDGE.md)**.

## Local development

```bash
# 1. Backend (Postgres required — see backend/.env.example for DATABASE_URL)
cd backend
cp .env.example .env        # fill in DATABASE_URL + JWT_SECRET
npm install
npm run dev                 # starts on http://localhost:3001 (PORT env overrides)

# 2. Frontend (in a second terminal)
cd frontend
cp .env.example .env.local  # optional; defaults already point at :3001
npm install
npm run dev                 # http://localhost:3000
```

The frontend calls the API at `http://localhost:3001` in development
(`frontend/next.config.js`), which matches the backend default port
(`backend/index.js`). In production the frontend falls back to the Render API
(`https://cyberqalqon-api.onrender.com`); override with `NEXT_PUBLIC_API_URL` if needed.

## Sign in with Google and GitHub

Optional, and off until configured: each button appears only when the API has
that provider's client id and secret (`GET /v1/auth/oauth/providers`).

1. Create an OAuth client:
   - **Google:** Google Cloud Console → APIs & Services → Credentials → *Create
     credentials* → *OAuth client ID* → *Web application*.
   - **GitHub:** Settings → Developer settings → OAuth Apps → *New OAuth App*.
2. Register the callback URL (local and production):
   `http://localhost:3001/v1/auth/oauth/<google|github>/callback` and
   `https://cyberqalqon-api.onrender.com/v1/auth/oauth/<google|github>/callback`.
3. Set `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` and `GITHUB_CLIENT_ID` /
   `GITHUB_CLIENT_SECRET` in `backend/.env` (and in the Render dashboard).

How it works: the API runs the authorization-code flow (state in a signed
HttpOnly cookie, PKCE for Google), reads the profile, and finds or creates the
account. A provider account links to an existing account by email only when the
provider verified the email and that account has no password (password sign-up
does not verify email); otherwise the learner is asked to sign in with the
password. Links live in `user_identities`. The session token is handed to
`/auth/callback/` in the URL fragment and removed from history at once.

## Deployment

- **Frontend → GitHub Pages** on the custom domain `cyber-qalqon.uz` (served at the root, no base path):
  `.github/workflows/deploy-pages.yml` builds `frontend/` as a static export on
  every push to `main` that touches `frontend/`, and can be run manually via
  `workflow_dispatch`.
- **Backend → Render:** `render.yaml` provisions the API + Postgres together. The
  server reseeds the curriculum on start (`setup()`), so content ships with a
  normal deploy.
- **Order:** deploy the API first, then rebuild the frontend — the module list is
  fetched at build time, so a frontend rebuild before the API update freezes a
  stale module list.
- Live: <https://cyber-qalqon.uz/> (DNS at ahost.uz: four GitHub Pages A records on `@`, `www` CNAME → `olimjongulomov320-eng.github.io`) 
