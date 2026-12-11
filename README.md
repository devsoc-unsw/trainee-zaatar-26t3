Welcome to Tangles by team Za'atar!

## General Setup

1. Install [Node.js](https://nodejs.org) **20.19+** (check with `node -v`).
2. Install pnpm: `npm install -g pnpm` (check with `pnpm -v`).
3. Make sure you can clone with SSH ([GitHub SSH setup](https://docs.github.com/en/authentication/connecting-to-github-with-ssh)), or use the HTTPS link from the repo's **Code** button instead.
4. Clone and run:

```bash
git clone git@github.com:devsoc-unsw/trainee-zaatar-26t3.git
cd trainee-zaatar-26t3/frontend
```

## Setup - Frontend

To run the frontend in your development environment, run:
```bash
pnpm install
pnpm dev
```

1. Open the URL the terminal prints (usually http://localhost:5173). Press **Ctrl+C** to stop.
2. In VS Code, open the **repo root** (`trainee-zaatar-26t3`) and click **Install** when it suggests the Prettier extension (formats on save).

> ⚠️ Run all `pnpm` commands inside `frontend/`.

## Before you commit - Frontend

```bash
pnpm format   # formats code + runs ESLint fixes; fix anything it still reports
pnpm check    # confirms formatting, lint and type all pass without changing files
```

## Add a page - Frontend

Create a file in `src/routes/` while `pnpm dev` is running. The file name is the URL:

- `routes/about.tsx` → `/about`
- `routes/projects/$id.tsx` → `/projects/123`

Link to it with `<Link to="/about">` from `@tanstack/react-router` (not `<a href>`).

## Setup - Backend

1. Install and set up [Docker Desktop](https://www.docker.com/products/docker-desktop/). 
2. In the root (`/`), run `docker compose up` while you have Docker running to start up your database.
3. `cd` into `/backend`, and run `pnpm install` to install all dependencies.
4. Run `pnpm prisma migrate dev` to run database migrations.
5. Run `pnpm prisma generate` to generate your database client.
6. Run `pnpm run dev` to start running the server. It should be accessible at the URl printed to the terminal (Usually `localhost:3000`).

## Before you commit - Backend

```bash
pnpm format
pnpm check
```

## Rules

- **Use pnpm only.** Never commit a `package-lock.json`.
- **Don't edit `routeTree.gen.ts`.** It's auto-generated.
- **Keep TypeScript on `~6.0.3`.** `typescript-eslint` only supports TS below 6.1, because TS 7 (released July 2026) doesn't have the compiler API it needs yet. Upgrade only once `typescript-eslint` supports it (expected after TS 7.1).
- **Never use `--force`.** Ask on Discord instead.
