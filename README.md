# Barakah Budget

Mindful budgeting guided by Islamic values. Monorepo with a Next.js web app, a NestJS API, PostgreSQL (Prisma), shared TypeScript packages and documentation.

> **Status:** Foundation (Phase 1). Product features — auth, family/personal ledgers, Need/Want tagging, bKash/Nagad orders — arrive in Phase 2. Content and features follow the [Islamic Principles & Content Policy](docs/islamic-principles.md).

## Quick start (contributors)

Prerequisites: **Node 22** (see `.nvmrc`), **Git**, **Docker Desktop** (or Docker Engine + Compose v2).

```bash
corepack enable        # once per machine (Windows: run in an administrator terminal)
pnpm setup             # install, env files, Postgres, migrations, demo data
pnpm dev               # web http://localhost:3000 · api http://localhost:4000/api/health
```

No pnpm yet? `node scripts/setup.mjs` does the same and uses pnpm through Corepack.

`pnpm setup` is safe to run again at any time, and works in every [git worktree](docs/workflow.md#git-worktrees) with its own ports and databases.

## Self-hosting

Run a released version with Docker, no source code needed: see [docs/self-hosting.md](docs/self-hosting.md).

## Everyday commands

| Command                  | What it does                                             |
| ------------------------ | -------------------------------------------------------- |
| `pnpm dev`               | Web + API in watch mode                                  |
| `pnpm lint`              | ESLint across the workspace                              |
| `pnpm typecheck`         | TypeScript checks                                        |
| `pnpm test:changed`      | Unit tests affected by your branch (vs `origin/develop`) |
| `pnpm test:e2e:changed`  | Only the backend e2e specs your branch added or modified |
| `pnpm test` / `test:e2e` | Full unit / e2e suites (CI runs these)                   |
| `pnpm db:migrate`        | Create a migration after editing `schema.prisma`         |
| `pnpm db:seed`           | Reload base + demo data into your dev database           |
| `pnpm worktree:clean`    | Drop databases left behind by deleted worktrees          |
| `pnpm release:tag`       | Maintainers: tag a release on `main`                     |

## Documentation

- [Getting started](docs/getting-started.md) · [Workflow & worktrees](docs/workflow.md) · [Environments](docs/environments.md)
- [Architecture](docs/architecture.md) · [Database](docs/database.md) · [Self-hosting](docs/self-hosting.md)
- [Runbooks](docs/runbooks/README.md) · [Architecture decisions](docs/adr/README.md) · [Islamic principles](docs/islamic-principles.md)
- [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Code of conduct](CODE_OF_CONDUCT.md)

## License

[MIT](LICENSE) — **pending owner confirmation** before the first release.
