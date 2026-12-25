# Akanksha Gupta — Developer Portfolio

A full-stack developer portfolio built with React, TypeScript, Express and MongoDB.

- **Live site:** [akanksha-gupta-portfolio-1.onrender.com](https://akanksha-gupta-portfolio-1.onrender.com/)
- **Docs:** [Architecture](docs/architecture.md) · [Project API](docs/project-api.md) · [Deployment](docs/deployment.md) · [Performance](docs/performance.md) · [Security](docs/security.md)

## Highlights

- 654 automated frontend and backend tests, run in GitHub Actions on every push to `master`.
- 33 manual production checks passed after the first deployment: 9 API, 12 security and SEO, and 12 end-to-end ([results](docs/deployment.md#manual-production-checks-33-of-33-passed)).
- Initial JavaScript held under a 100 KiB gzip budget, enforced in CI.
- Project data ships with the client, so projects render instantly while the free-tier API cold-starts.

## Features

- Paginated case studies with URL-based page state, backed by a project API that also supports search and technology filtering.
- Case study pages with problem, role, decisions, impact and source links, plus previous/next navigation.
- Light, dark and system themes.
- Request cancellation, retry handling and route-level error recovery.
- Accessible navigation: keyboard support, route focus management, contrast and reduced motion.

## Architecture

```mermaid
flowchart LR
    U[Browser] --> F[React Frontend - Render]
    F --> B[Express API - Render]
    B --> D[MongoDB Atlas]
    S[Shared TypeScript Contracts] -.-> F
    S -.-> B
```

| Layer    | Technology                                                       |
| -------- | ---------------------------------------------------------------- |
| Frontend | React, TypeScript, Vite, React Router, CSS                       |
| Backend  | Node.js, Express, TypeScript                                     |
| Database | MongoDB (local) and MongoDB Atlas (production)                   |
| Shared   | `@portfolio/contracts`: project data, DTOs and validation limits |
| Testing  | Vitest, React Testing Library, user-event, jest-dom, Supertest   |
| Hosting  | Render Static Site and Render Web Service                        |
| CI       | GitHub Actions                                                   |

The client and server both consume `@portfolio/contracts` and still validate at runtime. The backend is split into routes, controllers, services, validators and repositories. MongoDB repositories are injected at startup, and ordinary tests use in-memory or mocked repositories.

Project content lives in `shared/src/projects.ts`. The client renders it immediately and replaces it with the API response, and `npm run db:seed` writes the same data to MongoDB. Edit that file and reseed rather than editing projects in the database directly.

## AI assistance

Built with help from Claude and ChatGPT for code, tests, debugging, learning and copy. I chose the requirements, architecture and stack, and reviewed every AI-written change.

## Local development

Requires Node.js 26 and npm 11. The local MongoDB scripts are Windows-only and expect MongoDB Community Server under `tools/mongodb/` and mongosh under `tools/mongosh/`. Data is stored in `.local/mongodb/data/` and the server listens on `127.0.0.1:27018`.

Install dependencies and build the shared contracts:

```powershell
npm ci
npm --prefix client ci
npm --prefix server ci
npm run build:shared
```

Create `server/.env` from `server/.env.example`:

```
MONGODB_URI=mongodb://127.0.0.1:27018
MONGODB_DATABASE=portfolio_db
```

Then run each of these in its own terminal:

```powershell
npm run db:start
```

```powershell
npm run db:prepare
npm run db:seed
npm --prefix server run dev
```

```powershell
npm run dev
```

The frontend runs at http://localhost:5173 and proxies API calls to http://127.0.0.1:4000. Rebuild the shared package whenever `shared/src` changes. Use fictional contact data locally.

## Quality checks

From the repository root:

```powershell
npm run check:all                           # client lint, tests and build; server typecheck and tests
npm run coverage:all                        # V8 coverage reports in each app's coverage/ folder
npm run test:security                       # security regression tests
npm run test:mongo                          # real MongoDB integration tests (MongoDB must be running)
npm run check:release                       # check:all, server build and MongoDB tests
npm --prefix client run check:performance   # bundle budgets
```

MongoDB integration tests use uniquely named temporary databases with guarded cleanup, never the development database.

### Performance budgets

| Measurement                        |  Budget |
| ---------------------------------- | ------: |
| Initial JavaScript, raw            | 320 KiB |
| Initial JavaScript, estimated gzip | 100 KiB |
| Initial CSS, estimated gzip        |   6 KiB |

Project detail code must stay outside the initial bundle. `npm --prefix client run build:analyze` reports the bundle composition from the Vite manifest.

## Known limitations

- The free-tier backend sleeps when idle, so the first API response can take around 20 seconds.
- No automated real-browser end-to-end tests, load testing, production monitoring or real-user Core Web Vitals yet.
- Rate limiting is in-memory and would need a shared store for more than one instance.
- Local database scripts are Windows-only and the local database has no authentication.
- Legacy JSON contact records are not migrated automatically.
- Deployment checks are not a full security audit or capacity assessment.
