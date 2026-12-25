# Production Deployment

The portfolio has been live since 17 December 2026 at
[akanksha-gupta-portfolio-1.onrender.com](https://akanksha-gupta-portfolio-1.onrender.com/).
This document covers the current setup, the recorded results and the known limits.

## Current setup

| Part     | Service              | Details                                                        |
| -------- | -------------------- | -------------------------------------------------------------- |
| Frontend | Render Static Site   | Publishes `client/dist`                                        |
| API      | Render Web Service   | Free plan, one instance, Oregon region, Node.js                |
| Database | MongoDB Atlas (free) | `portfolio_db`, with `projects` and `contact_submissions`      |
| CI       | GitHub Actions       | [ci.yml](../.github/workflows/ci.yml), on `master` and all PRs |

Both Render services build from the repository root and deploy automatically on every
commit to `master`. CI runs separately and does not block a deploy.

### Build and start commands

Frontend build:

```shell
npm ci --prefix server --include=dev && npm ci --prefix client --include=dev && npm run build:shared && npm --prefix client run build
```

The frontend installs the server packages because the shared contracts are compiled with
the server's TypeScript.

API build and start:

```shell
npm ci --prefix server --include=dev && npm run build:shared && npm --prefix server run build
npm --prefix server run start
```

### Routing

The browser only calls relative `/api` URLs. The static site forwards them to the API, so
the frontend and API share one origin. Other paths, such as `/projects/1`, serve the React app.

### API environment variables

Values are set in the Render dashboard and are never committed. Render supplies `PORT`.

| Variable               | Purpose                                                     |
| ---------------------- | ----------------------------------------------------------- |
| `NODE_ENV`             | `production`; makes the server listen on all interfaces     |
| `MONGODB_URI`          | Atlas connection string                                     |
| `MONGODB_DATABASE`     | Database name                                               |
| `CORS_ALLOWED_ORIGINS` | Exact HTTPS origins; other schemes are rejected at startup  |
| `TRUST_PROXY_HOPS`     | Number of trusted proxies, 0–5, used to identify client IPs |

### Database setup

`npm run db:init:production` creates the collections, validators and indexes, then
seeds the projects. It refuses to run unless production mode, an explicit confirmation and the expected Atlas hostname are all set.

## Results

### Automated checks

| Check                     | Result     | Date        | Where                                                                                            |
| ------------------------- | ---------- | ----------- | ------------------------------------------------------------------------------------------------ |
| Frontend tests            | 286 passed | 25 Dec 2026 | Local, `npm test` in `client`; unused code and its 37 tests were removed after the 23 Dec CI run |
| Backend tests             | 368 passed | 23 Dec 2026 | [CI run](https://github.com/AkankshaakGupta/fullstack-portfolio/actions/runs/51288933424)        |
| Formatting, lint, builds  | Passed     | 23 Dec 2026 | Same CI run                                                                                      |
| Bundle budgets            | Passed     | 23 Dec 2026 | Same CI run; sizes in [performance.md](performance.md)                                           |
| Security regression tests | 111 passed | 25 Dec 2026 | Local, `npm run test:security`; part of the 368 backend tests                                    |
| Real MongoDB tests        | 39 passed  | 25 Dec 2026 | Local, `npm run test:mongo`; not run in CI and not part of the 654 total                         |

The 654 tests quoted in the README are the 286 frontend and 368 backend tests.

### Manual production checks: 33 of 33 passed

Recorded on 17 December 2026, after the first deployment.

| Group                    |      Passed | Areas covered                                                                                                                                                  |
| ------------------------ | ----------: | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Production API           |       9 / 9 | Integration between the deployed frontend, API and database                                                                                                    |
| Security, HTTPS and SEO  |     12 / 12 | HTTPS, security headers, API protections, cross-origin handling, search and Open Graph metadata, canonical URLs, sitemap, robots                               |
| End-to-end user journeys |     12 / 12 | Navigation, project search and filtering, pagination, project details and invalid routes, contact form and persistence, themes, responsive layouts, API health |
| **Total**                | **33 / 33** |                                                                                                                                                                |

These were one-time checks. Only the group totals and areas were recorded, not a log for
each check, and they have not been repeated in full since. The site has changed since then: on
19 December 2026 the contact form was replaced by email and LinkedIn links, and the project
search and filter controls were hidden.

### Live spot checks

Run against the production URL on 25 December 2026.

| Check                                   | Result                                                                                        |
| --------------------------------------- | --------------------------------------------------------------------------------------------- |
| Home page and a direct project URL      | 200                                                                                           |
| HTTP request                            | 301 redirect                                                                                  |
| `/robots.txt` and `/sitemap.xml`        | 200                                                                                           |
| `/api/health` and `/api/health/ready`   | 200; ready                                                                                    |
| `/api/projects` and `/api/projects/1`   | 200                                                                                           |
| Unknown project ID                      | 404                                                                                           |
| Repeat request with a matching ETag     | 304                                                                                           |
| Request from an origin not on the list  | No `Access-Control-Allow-Origin` header returned                                              |
| Site security headers                   | CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`, Referrer-Policy and Permissions-Policy present |
| First API response after an idle period | 23.8 seconds; the following API requests took under 1 second                                  |

## Known limits

- The free API sleeps when idle, so the first request can take over 20 seconds. Bundled
  project data keeps the pages usable meanwhile.
- Deploys do not wait for CI, so a failing commit can still reach production.
- Routing rules, response headers and environment variables live in the Render dashboard,
  not in the repository.
- Rate limits are held in memory and suit one instance only.
- There are no automated real-browser tests, load tests, production monitoring or
  independent security assessment.
- Free-tier hosting and database limits apply.
