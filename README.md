# Tech Academy

A robotics learning platform with Software, Hardware, and Business tracks. Includes
authentication, persistent student progress, and an admin panel for managing
lessons.

## Quick start

```bash
npm install
```

Create a `.env` file at the repo root:

```
SUPER_ADMIN_USERNAME=your_chosen_username
SESSION_SECRET=some-long-random-string
```

- `SUPER_ADMIN_USERNAME` — the username that gets auto-promoted to **super admin**
  the first time it is registered (or, if it already exists in `data/users.json`,
  the next time the server starts).
- `SESSION_SECRET` — secret used to sign session cookies. Use a long random string
  in production.

Then:

```bash
npm run dev
```

Open the app, click **Sign up**, and register an account using exactly the
`SUPER_ADMIN_USERNAME` you chose. That account becomes the super admin.

## Roles

- **Student** (default for new signups) — gets persistent progress tracking
  (their completed lessons are saved across logins).
- **Admin** — can create and remove **units** and **lessons** in the
  departments they have been approved for.
- **Super admin** — can do everything an admin can, plus approve/reject pending
  admin requests and view progress for all students across every department.

### Approving admins

1. When someone signs up they can tick "I'd like to be a department admin" and
   choose which departments (Software, Hardware, Business) they want.
2. The super admin opens **Admin Panel → Approve Admins**, picks which
   departments to grant, and clicks **Approve**.

## Storage

Everything persists to JSON files in `data/` (gitignored):

- `data/users.json` — accounts and roles
- `data/lessons.json` — full lesson tree (seeded once from
  `shared/seed-content.ts` on first run; afterwards admins edit it through the UI)
- `data/progress.json` — per-user lesson completions
- `data/admin-requests.json` — pending admin requests

To reset the system, stop the server and delete the `data/` directory.

## Scripts

- `npm run dev` — start the dev server on port 5000 (override with `PORT`)
- `npm run build` — build client + server for production
- `npm run start` — run the production build
- `npm run check` — type-check the project
