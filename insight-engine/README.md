# Insight Engine — Internal Business Analytics

Natural-language interface to your MongoDB data + pre-built automotive dashboards.
Built with Next.js 14 · Tailwind · Azure OpenAI · MongoDB · NextAuth.

---

## Quick Start (Local Dev)

```bash
cd insight-engine

# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
# → Edit .env.local with your MongoDB URI, Azure OpenAI key, and NextAuth secret

# 3. Seed the first admin user (run once)
npm run dev
# In a second terminal:
curl -X POST http://localhost:3000/api/admin/seed

# 4. Open the app
# http://localhost:3000  →  redirects to /login
```

Login with the email/password you set in `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`.

---

## Docker Deployment (VPN server)

```bash
# 1. Copy and fill env file
cp .env.example .env.local

# 2. Build and start
docker compose up -d

# 3. Seed admin (first time only)
curl -X POST http://YOUR_SERVER_IP:3000/api/admin/seed

# App is now running at http://YOUR_SERVER_IP:3000
```

### VPN + Docker notes
- The Docker **host machine** must be connected to VPN (or inside the private network) for MongoDB access.
- No inbound VPN tunnel needed for users — they just access the app URL via browser.
- If hosting on a VM inside your corporate network, users access via the internal IP or a DNS alias (e.g. `http://insights.internal`).
- No special Streamlit/websocket config needed — standard HTTP only.

---

## Updating Your MongoDB Schema

Edit `src/lib/query-engine.ts` — the `SCHEMA_CONTEXT` constant at the top.
Describe your real collections and field names so the AI generates accurate queries.

Also update `ALLOWED_COLLECTIONS` in the same file to control which collections are queryable.

---

## Adding More Dashboard Widgets

Edit `src/app/api/dashboard/[slug]/route.ts` — add a new `case` in the switch.
Then add the widget call in `src/app/(app)/dashboard/page.tsx`.

---

## Adding More Users

```js
// Run in a script or MongoDB shell
db.users.insertOne({
  name: "Jane Smith",
  email: "jane@company.com",
  passwordHash: "<bcrypt hash>", // use bcrypt.hash("password", 12)
  role: "analyst",
  createdAt: new Date()
})
```

Or build a simple admin UI (Phase 2 suggestion).

---

## Phase 2 Roadmap

- [ ] Raw data CSV download (row cap + role-based)
- [ ] Saved/pinned queries
- [ ] Scheduled insight digest emails
- [ ] Admin UI for user management
- [ ] Custom dashboard builder (drag-and-drop)
- [ ] Slack integration for query results

---

## Security Notes

- MongoDB user should be **read-only** — never use admin credentials.
- `NEXTAUTH_SECRET` must be a random 32+ character string in production.
- `SEED_ADMIN_PASSWORD` should be changed immediately after first login.
- The query engine enforces: collection whitelist, operator blacklist, 500-row limit, 15s timeout.
- All queries are logged in `query_audit_log` collection for audit.
