# Final Project Handover — Day 20 Step 10

Date: 17 December 2026

Source audited: `f7b14a38235dfd8a4c936a1c325affb0421b6ac1` (`master`).

Project: Akanksha Gupta — Developer Portfolio

- Repository: https://github.com/AkankshaakGupta/akanksha-gupta-portfolio
- Documented live URL: https://akanksha-gupta-portfolio-1.onrender.com/
- [Project summary](project-summary.md)
- [Deployment record](deployment.md)

## 1. Closeout decision

The original full-stack portfolio development and deployment scope has been
completed as reported by the project owner. Day 19 recorded production
deployment and 33 passing manual verification checks. Day 20 closes the
development and handover scope, with the mock technical interview explicitly
deferred at the project owner's request.

This closeout is a documentation-only milestone, not a new deployment,
a comprehensive security audit, or a fresh automated release certification.
The repository was inspected to confirm source, configuration and test
artifacts exist. No live application, test suite, database or hosting
configuration was exercised or changed in Step 10.

The portfolio contains summaries of professional engineering work. It is not
a production banking or payment-processing application.

## 2. Roadmap closeout

| Milestone        | Status                                                               |
| ---------------- | -------------------------------------------------------------------- |
| Days 1–18        | Implementation and quality milestones reported complete              |
| Day 19           | Deployment and manual production verification reported complete      |
| Day 20 Steps 1–8 | Preparation and revision milestones reported complete                |
| Day 20 Step 9    | Mock interview deferred; preparation document remains available      |
| Day 20 Step 10   | Complete; owner confirmed review and synchronization of the handover |

### Day 20 reference map

| Step | Activity                               | Reference                                                          |
| ---- | -------------------------------------- | ------------------------------------------------------------------ |
| 1    | Final audit and release evidence       | [Project summary](project-summary.md), [Deployment](deployment.md) |
| 2    | Full-stack architecture                | [Architecture](architecture.md)                                    |
| 3    | React and advanced frontend            | Removed from repository                                            |
| 4    | Node, Express, REST and MongoDB        | Removed from repository                                            |
| 5    | Testing, security and performance      | Removed from repository                                            |
| 6    | Project decisions and STAR preparation | [Challenges](project-challenges.md)                                |
| 7    | Technical demonstration                | Removed from repository                                            |
| 8    | Resume and portfolio positioning       | Removed from repository                                            |
| 9    | Mock technical interview               | Deferred; guide removed from repository                            |
| 10   | Final handover                         | This document                                                      |

Deferring the interview does not invalidate the deployed application.
It does mean that the interview-readiness exercise is not yet complete.
Individual interview scores and private feedback are deliberately not
published in the repository.

## 3. Final implementation audit

| Area                                                         | Implementation evidence                                                                                                                            |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Homepage, project details and fallback routes                | [AppRoutes](../client/src/AppRoutes.tsx)                                                                                                           |
| Responsive UI, URL state, accessible controls                | [Architecture](architecture.md)                                                                                                                    |
| Debounced search and outdated request cancellation           | [useProjectsPage](../client/src/hooks/useProjectsPage.ts), [useAsyncResource](../client/src/hooks/useAsyncResource.ts)                             |
| API contracts and runtime response validation                | [Shared contracts](../shared/src/index.ts), [Projects API](../client/src/services/projectsApi.ts)                                                  |
| Express startup, middleware and dependency injection         | [Server entry](../server/src/index.ts), [App factory](../server/src/app.ts)                                                                        |
| Filtering, sorting and database pagination                   | [Mongo project repository](../server/src/repositories/mongoProjectRepository.ts), [API document](project-api.md)                                   |
| Validated contact persistence and keyed duplicate prevention | [Mongo contact repository](../server/src/repositories/mongoContactRepository.ts), [Database constraints](../server/src/database/ensureDatabase.ts) |
| Frontend application regression tests                        | [App integration tests](../client/src/App.integration.test.tsx)                                                                                    |
| Real database integration and concurrent retries             | [Mongo integration tests](../server/tests/mongo/database.mongo.integration.ts)                                                                     |
| Security regression coverage                                 | [Security integration tests](../server/tests/security.integration.test.ts)                                                                         |
| Performance budget enforcement                               | [Bundle budget tests](../client/scripts/bundle-budgets.test.mjs), [Performance](performance.md)                                                    |
| SEO discovery files                                          | [Sitemap](../client/public/sitemap.xml), [Robots](../client/public/robots.txt)                                                                     |

The application uses React, TypeScript and Vite for its frontend,
Node.js and Express for its API, shared TypeScript contracts, and the
MongoDB native driver for persistence.

## 4. Deployment and evidence register

| Layer                 | Documented deployment                                             |
| --------------------- | ----------------------------------------------------------------- |
| Frontend              | Render Static Site                                                |
| Backend               | Render Web Service                                                |
| Database              | MongoDB Atlas                                                     |
| Runtime configuration | Server-side environment variables                                 |
| API communication     | Relative /api routes with local Vite proxy and production routing |

See [Deployment](deployment.md) for the setup record. Do not change working
host settings just to complete the learning roadmap. Actual active service
status, credentials and database records were not checked in this step.

### Recorded Day 19 manual verification

| Category                           | Recorded result |
| ---------------------------------- | --------------: |
| Production API integration         |             9/9 |
| Security, HTTPS and SEO            |           12/12 |
| End-to-end production verification |           12/12 |
| Total                              |           33/33 |

### Historical quality milestones (not newly run)

| Evidence                             | Recorded milestone                   |
| ------------------------------------ | ------------------------------------ |
| Frontend ordinary tests              | 335 passing across 30 files          |
| Backend ordinary tests               | 345 passing across 25 files          |
| Focused backend security suite       | 98 passing (subset of backend tests) |
| Real MongoDB integration tests       | 38 passing at that milestone         |
| Frontend statement coverage          | 86.13%                               |
| Backend statement coverage           | 79.89%                               |
| Day 15 release and performance gates | Reported passed                      |

Source: [Progress log](PROJECT_PROGRESS.md). These counts and coverage
figures refer to recorded historical runs, not to the final inspected
commit. Do not combine overlapping test suites to inflate a total.

Final numerical coverage, final automated gate results and production
Lighthouse measurements are not recorded in the current summary/report.
Do not infer them from manual checks or older benchmark values.

See [Project summary](project-summary.md) and [Performance](performance.md)
for the evidence boundaries.
The bundle limits are configured budgets, not proof of measured speed
improvements.

## 5. Local handover

Run from the repository root on Windows PowerShell. First confirm you
have no uncommitted changes that would conflict with a pull.

```powershell
git status
git pull --ff-only origin master
git log -1 --oneline
code docs/final-handover.md
```

### Reinstall only when needed

For a clean clone or missing dependencies, use the project's compatible
Node.js/npm setup and tracked lockfiles:

```powershell
npm.cmd ci
npm.cmd --prefix client ci
npm.cmd --prefix server ci
npm.cmd run build:shared
```

Do not omit server development dependencies when compiling shared
contracts: the current build uses the server's TypeScript compiler.

The local MongoDB and mongosh binaries are intentionally excluded from
Git. Set up compatible binaries in the documented tools directories and
ensure the local database data directory exists before starting MongoDB.

For first-time local configuration only, create server/.env from the
tracked example if it is absent:

```powershell
if (-not (Test-Path server/.env)) {
    Copy-Item server/.env.example server/.env
}
```

Review the local database configuration. For this project's configured
local development setup, MongoDB listens on 127.0.0.1:27018. Never use
the production Atlas URI in local preparation or seed commands.

### Start local services (separate terminals)

```powershell
npm.cmd run db:start
```

For a new local database, prepare validators/indexes and seed project
records in another terminal after confirming the effective environment
points only to the intended local development database:

```powershell
npm.cmd run db:prepare
npm.cmd run db:seed
```

Start Express and React in independent terminals:

```powershell
npm.cmd --prefix server run dev
```

```powershell
npm.cmd run dev
```

- Frontend: http://localhost:5173
- Backend: http://127.0.0.1:4000
- Local MongoDB: 127.0.0.1:27018

Read-only smoke checks (when the local services are running):

```powershell
Invoke-RestMethod http://127.0.0.1:4000/api/health
Invoke-RestMethod http://127.0.0.1:4000/api/health/ready
Invoke-RestMethod "http://127.0.0.1:4000/api/projects/page?page=1&pageSize=10"
```

Expected if healthy and ready: successful JSON responses, with a paginated
project result on the third request. This document does not claim these
commands were executed on the final commit.

## 6. Optional fresh quality evidence

The test infrastructure remains available for maintenance or before a
future release. These commands do not need to be repeated merely for
a documentation-only closeout; run them if a fresh verified release
record is needed.

With local MongoDB running and the same local-only test precautions:

```powershell
npm.cmd run build:shared
npm.cmd run check:release
npm.cmd run coverage:all
npm.cmd run test:security
npm.cmd --prefix client run check:performance
```

Check each command's exit code before continuing. The release gate
includes ordinary checks, a backend build and separate MongoDB integration
tests. It does not automatically include every focused gate and coverage
command above. Save real output with the commit hash and date; do not mark
an unrun command as passed. Record fresh desktop and mobile Lighthouse
results separately if measured.

## 7. Known limitations and future improvements

| Priority    | Improvement                                                                             | Why                                                       |
| ----------- | --------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| High        | Verify deployed links and capture missing current quality evidence before a new release | Avoid claiming stale results                              |
| High        | Automate real-browser user journeys                                                     | Existing UI/API/database tests do not replace browser E2E |
| Medium      | Add CI enforcement and reproducible quality reports                                     | Reduce manual release verification                        |
| Medium      | Add production monitoring, availability and error alerts                                | Detect outages and regressions                            |
| Medium      | Measure real-user performance and investigate layout shift                              | Validate UX rather than relying on bundle size            |
| Conditional | Improve database search/indexes, pagination and distributed rate limiting               | Only if real requirements and measurements justify them   |
| Conditional | Cross-platform local MongoDB setup                                                      | Reduce Windows-specific setup friction                    |

Free-tier hosting can produce cold starts and resource limits. Current
production dataset size, capacity and independent security assurance are
not established by this project.

## 8. Portfolio usage and maintenance

When demonstrating the portfolio, keep professional employment claims
separate from self-directed project experience. Verify public links before
sharing them with recruiters.

For future application changes:

1. Inspect the latest master snapshot; use a clean branch for new work.
2. Make a focused, reviewable change and add appropriate regression tests.
3. Run relevant local checks and record the actual output.
4. Review configuration for secrets and accidental personal data.
5. Deploy only when intended and verify the related production flows.
6. Update documentation and maintain an accurate release record.

Keep credentials, environment files, MongoDB data and contact submissions
out of Git. The repository's .gitignore protects common local paths but
does not guarantee that credentials were never committed historically.
No credential audit or production permissions assessment was performed
during this closeout.

## 9. Final handover checklist

- [x] Deployment and project summary documentation exist.
- [x] Architecture, practice and demo guides exist.
- [x] Source and relevant test artifacts inspected.
- [x] Recorded verification distinguished from missing current measurements.
- [x] Deferred interview explicitly recorded without marking it passed.
- [x] Local repository synchronized to the handover commit (owner-confirmed).
- [x] Owner reviewed handover and confirmed Step 10 complete.

The project owner confirmed Step 10 complete on 17 December 2026, including
review and local synchronization of handover commit
`a2a91b2866bb050cbd81fe4c1d57acf4930be77d`. The application development roadmap is closed independently of the
remaining interview exercise. Resume the mock interview later from the
candidate's saved progress.

End of the planned 20-day application development roadmap.
