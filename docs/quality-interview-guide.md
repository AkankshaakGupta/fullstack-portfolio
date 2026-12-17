# Testing, Security and Performance — Interview Revision

Day 20 — Step 5

Source audited: `236d7e1be1c346c59e1efb2d7da7787b7338e062` (`master`).
This guide describes implemented tests and controls, configured limits, and
documented verification. It does not claim that tests were rerun or that the
live application received an independent security or performance assessment.

Related documents: [Architecture](architecture.md),
[Frontend revision](frontend-interview-guide.md),
[Backend revision](backend-interview-guide.md),
[Deployment](deployment.md), [Performance](performance.md),
[Project summary](project-summary.md).

## 1. Testing strategy and levels

The portfolio uses a mixture of pure logic tests, component tests, application
integration tests, Express API integration tests and separate real-MongoDB
integration tests. It also has manual production verification and a dedicated
bundle-budget regression gate.

```mermaid
flowchart TD
    A["Unit tests: pure logic"] --> B["Component tests: observable UI"]
    B --> C["React application integration: mocked network"]
    A --> D["Express API integration: injected repositories"]
    D --> E["Real local MongoDB integration"]
    C --> F["Manual production user journey"]
    E --> F
```

| Level | Source | Scope |
|---|---|---|
| Unit | [contactFormReducer.test.ts](../client/src/reducers/contactFormReducer.test.ts) | State transition rules without DOM or HTTP |
| Component | [ProjectCard.test.tsx](../client/src/components/ProjectCard/ProjectCard.test.tsx) | Rendering, disclosure, keyboard and independent state |
| Component/feature | [ContactForm.test.tsx](../client/src/components/Contact/ContactForm.test.tsx) | Validation, pending state, success and network-error recovery |
| Component resilience | [RouteErrorBoundary.test.tsx](../client/src/components/ui/RouteErrorBoundary/RouteErrorBoundary.test.tsx) | Error fallback and recovery behavior |
| Frontend application integration | [App.integration.test.tsx](../client/src/App.integration.test.tsx) | Routing, project loading, API failures, filtering, contact workflow |
| Server API integration | [projectPagination.integration.test.ts](../server/tests/projectPagination.integration.test.ts) | Query validation, pagination, response/cache behavior |
| Security integration | [security.integration.test.ts](../server/tests/security.integration.test.ts) | Middleware interaction, malformed/oversized input, rate limiting, errors and shutdown |
| MongoDB integration | [database.mongo.integration.ts](../server/tests/mongo/database.mongo.integration.ts) | Real database constraints, seeding, repository/API results and concurrent retries |
| Performance-budget regression | [bundle-budgets.test.mjs](../client/scripts/bundle-budgets.test.mjs) | Limit boundaries, invalid measurements and deferred-entry requirement |

The frontend uses Vitest with jsdom, React Testing Library and user-event.
The server uses Vitest in a Node environment and Supertest for Express HTTP
assertions. The bundle-budget evaluator uses Node's built-in test runner.

The existing frontend integration suite uses controlled mocked fetch
responses; it is not a complete real-browser E2E suite. No comprehensive
browser automation or production load-test results are established by
this audit.

## 2. How to explain a real test

Use arrange, act and assert, then explain what failure the test would detect.

### Example A — frontend loading and retry

The application integration test prepares a deferred mocked HTTP response,
renders the routes, checks that a loading message appears before data, resolves
the mock, and asserts that the project headings appear and the loading state
disappears. Another test responds 500 followed by a successful response,
clicks Try Again, and verifies recovery.

This validates rendered behavior, not a private useState variable or only
a snapshot of HTML. It also does not prove actual production HTTP latency.

### Example B — security middleware interaction

In security.integration.test.ts, a fixture creates an Express application
with mock repositories and deliberately small test-specific rate limits.
A malformed JSON request returns 400 with expected headers and a request ID.
The test asserts that the contact repository save function was not called.
Because the test contact allowance is one request, the next attempt returns
429, demonstrating that rejected requests consume the configured allowance.

A separate preflight test establishes that the OPTIONS request succeeds,
a permitted contact POST creates a resource, and a subsequent limited
request preserves CORS/security/request-ID headers without saving again.

Do not confuse fixture limits (one contact request, three project requests
per minute) with the production defaults.

### Example C — true database persistence

The real MongoDB suite prepares a uniquely named temporary database, seeds
fictional projects, exercises the Express application with real repositories,
and tests database uniqueness, invalid records, writes, keyed replay and
concurrent HTTP retries. This covers behavior that a mocked storage function
alone could not establish.

## 3. Isolation, fixtures and test coverage

Read [client Vitest configuration](../client/vitest.config.ts),
[server Vitest configuration](../server/vitest.config.ts), and
[Mongo integration configuration](../server/vitest.mongo.config.ts).

Ordinary server tests include tests/**/*.test.ts; the separate MongoDB
configuration includes tests/mongo/**/*.mongo.integration.ts. The MongoDB suite
uses the fixed local URI mongodb://127.0.0.1:27018, a randomly generated
portfolio_test_ database name, ownership checks before clearing records, and
guarded cleanup. It rejects an unexpected existing test database and drops
only the owned temporary database before closing its connection.

The coverage provider is V8. HTML and JSON summary reports are configured.

| Metric | What it measures | Backend configured minimum | Frontend configured minimum |
|---|---|---:|---|
| Statements | Executed statements | 75% | Not configured |
| Branches | Executed alternative paths | 80% | Not configured |
| Functions | Called functions | 70% | Not configured |
| Lines | Executed source lines | 75% | Not configured |

**Audit finding:** client/vitest.config.ts contains coverage configuration but
no explicit thresholds. Do not claim an automated frontend coverage-threshold
gate is configured. The server coverage thresholds apply when coverage is
requested, not simply because the ordinary test command runs.

Coverage says which code executed. It does not guarantee correct assertions,
complete scenario coverage, accessibility, security, or production reliability.
High line coverage with untested failure branches is a common blind spot.

## 4. Quality gates and exactly what they run

Read [root package.json](../package.json),
[client package.json](../client/package.json), and
[server package.json](../server/package.json).

| Root command or explicitly scoped command | Scope |
|---|---|
| npm.cmd run build:shared | Compile the shared contracts (server TypeScript dependency) |
| npm.cmd run check:all | Client lint, tests and build; server source/test typecheck and ordinary tests |
| npm.cmd run check:release | check:all, server compiled build and separate real MongoDB tests |
| npm.cmd run coverage:all | Client and server ordinary-test coverage runs; server thresholds |
| npm.cmd run test:security | Shared build and selected server security/configuration/readiness/shutdown tests |
| npm.cmd run test:mongo | Shared build and isolated real-MongoDB suite |
| npm.cmd --prefix client run check:performance | Budget regression tests, production manifest build and budget verification |
| npm.cmd --prefix client run build:analyze | Build and print bundle analysis without budget failure enforcement |

The release command does not explicitly run coverage:all or check:performance;
those are separate gates. The ordinary server test suite includes security
test files; the dedicated security script selects those files for focused
verification. The MongoDB suite is separate from the ordinary coverage runs.

Scripts are locally runnable quality gates, not evidence of a configured
required GitHub Actions check or an enforced CI/CD quality gate for deployed
releases.

Optional local practice (dependencies installed and local MongoDB running):

```powershell
npm.cmd run build:shared
npm.cmd run check:release
npm.cmd run coverage:all
npm.cmd run test:security
npm.cmd --prefix client run check:performance
```

Run and inspect each command separately; record actual exit codes and test
summary lines. Do not use production credentials or replace the guarded test URI
with an Atlas production connection. This revision step does not require
rerunning all tests if verified output from the same application source
revision is available.

## 5. Security: implemented defense in depth

Read [Express application](../server/src/app.ts),
[security headers](../server/src/middleware/securityHeaders.ts),
[CORS middleware](../server/src/middleware/corsPolicy.ts),
[CORS config](../server/src/config/corsConfig.ts),
[rate limiting](../server/src/middleware/rateLimiters.ts),
[rate-limit defaults](../server/src/config/rateLimitConfig.ts),
[app configuration](../server/src/config/appConfig.ts),
[error middleware](../server/src/middleware/errorHandler.ts),
and [database constraints](../server/src/database/ensureDatabase.ts).

```mermaid
flowchart TD
    R["Incoming API request"] --> H["Helmet headers and request ID"]
    H --> C["CORS policy and shutdown guard"]
    C --> L["Endpoint/method rate limit"]
    L --> P["Bounded JSON parser"]
    P --> V["Application validation"]
    V --> S["Service and repository"]
    S --> M["MongoDB schema and uniqueness rules"]
    P -->|Malformed or oversized| E["Central safe public error"]
    S -->|Infrastructure failure| E
```

| Control | Implemented behavior | Boundary |
|---|---|---|
| Helmet | CSP, frame denial, nosniff, production HSTS, referrer and resource policies | API response headers; not proof of frontend-document headers or complete XSS prevention |
| CORS | Exact allowed origins, production HTTPS origin validation, specified methods/headers; credentials disabled | Browser cross-origin access, not authentication or a ban on all direct clients |
| Rate limiting | Project GET/HEAD 100/minute; contact POST 5/15 minutes; all relevant attempts count | Process-local store in current configuration, proxy identity matters |
| JSON body limit | 16 KB | Limits parsed request size, not a complete denial-of-service defense |
| Application validation | Type, field, query, length and key checks; literal regex escaping | Business/input boundary, complementing other layers |
| Database validators/indexes | Required BSON shape and unique app IDs/keyed submissions | Persistence correctness, not authorization |
| Safe errors | Structured messages and request IDs, no raw internal failure message | Not a substitute for monitoring or access control |
| Configuration | Secrets provided server-side; explicit valid production config and proxy-hop setting | Actual dashboard permissions, TLS and network access must be checked separately |

The website and backend use separate Render services. Express middleware affects
responses passing through Express; the static site's document headers are a
separate deployment concern. The Day 19 deployment record reports production
header/HTTPS and SEO verification, not an independent header recapture today.

CORS is not authentication. The portfolio exposes public project reads and a
public contact submission endpoint. It does not implement an authenticated
user/admin system. There is no claim of zero vulnerabilities, a penetration
test, or comprehensive production capacity verification.

The production configuration requires exact HTTPS CORS origins. Reverse proxy
trust affects the request IP used by rate limiting; configure it according to
the actual deployment topology, not an arbitrary broad trust setting. Do not
change security settings simply to make a test pass.

## 6. Reliability and observability

The portfolio includes request IDs, structured request-completion/aborted
logging, sanitized error results, health/readiness endpoints, and shutdown
coordination.

Read [requestContext.ts](../server/src/middleware/requestContext.ts),
[requestLogger.ts](../server/src/middleware/requestLogger.ts),
[databaseReadiness.ts](../server/src/database/databaseReadiness.ts), and
[resilienceConfig.ts](../server/src/config/resilienceConfig.ts).

The readiness check uses a bounded wait for a shared in-flight DB ping. The
shutdown guard rejects new application operations while allowing liveness
to show the process is still responding. This is a useful example of
graceful failure handling, not a full monitoring or incident-response platform.

Use the X-Request-Id header to correlate an enquiry or failed request with
backend logs. Avoid putting actual contact payloads or credentials into logs.
The request logger records a duration, status, endpoint category and request ID;
it is not a distributed tracing system or a latency percentile dashboard.

## 7. Performance engineering decisions

Read [ProjectCard](../client/src/components/ProjectCard/ProjectCard.tsx),
[useProjectsPage](../client/src/hooks/useProjectsPage.ts),
[ProjectDetailsPage](../client/src/projectDetail/ProjectDetailsPage.tsx),
and [project controller](../server/src/controllers/projectController.ts).

| Optimization | Reason | Caveat |
|---|---|---|
| Server-side pagination | Limit delivered and rendered project items | Offset and count queries may cost more with large collections |
| Debounced search (300 ms) | Reduce requests during typing | Creates a short wait; no measured request reduction % recorded |
| Request cancellation | Avoid obsolete UI results and unnecessary work | Aborting client fetch cannot guarantee server processing stops |
| React.memo | Skip some unchanged-prop renders | Context/local state or new references can cause re-renders |
| Deferred project details | Keep detail content outside the initial code graph | Need loading and error recovery |
| Private cache freshness (60 seconds) and ETags | Permit reuse/conditional validation of project representations | 304 is not proof that no database query or serialization occurred |

Explain which bottleneck each change addresses. Do not claim that using an
optimization automatically proves speed improvement, reduced production cost,
or capacity for millions of records.

## 8. Bundle analyzer and performance budgets

Read [analyze-build.mjs](../client/scripts/analyze-build.mjs),
[bundle-budgets.mjs](../client/scripts/bundle-budgets.mjs), and
[bundle-budgets.test.mjs](../client/scripts/bundle-budgets.test.mjs).

```mermaid
flowchart LR
    A["Production Vite build with manifest"] --> B["Traverse static entry imports"]
    B --> C["Deduplicate and measure JS/CSS files"]
    C --> D["Compare byte budgets and deferred detail entry"]
    D -->|Within budgets| E["Exit success"]
    D -->|Violation| F["Nonzero exit code"]
```

| Metric | Current configured budget | Reported Day 14 historical result |
|---|---:|---:|
| Initial JS raw | 320 KiB | 280.38 KiB |
| Initial JS estimated gzip | 100 KiB | 87.67 KiB |
| Initial CSS estimated gzip | 6 KiB | 4.50 KiB |
| ProjectDetailsContent | Deferred entry outside initial graph | Historical verification: deferred |

The analyzer follows static imports from manifest entry keys and uses sets to
avoid counting repeated file references. It measures raw bytes and calculates
gzip estimates with Node zlib. Its check requires the project detail content
to remain a dynamic entry outside the initial graph. A failed verification
sets a nonzero process exit code. The separate Node test suite checks
at-budget acceptance, one-byte violations, missing deferral and invalid values.

The values in the table are historical reported measurements from
[performance.md](performance.md), not a build run from this commit. Estimated
gzip is not an observation of actual network transfer compression. This
manifest analysis does not account for every runtime request, browser CPU
cost, backend cold startup, or user-device differences.

## 9. Lighthouse, accessibility, SEO and measurement

| Metric | What to explain |
|---|---|
| FCP | When initial content is painted |
| LCP | When the largest relevant visible content element is rendered |
| TBT | Lab measure of main-thread blocking; not a direct field INP measurement |
| INP | Interaction responsiveness observed across eligible interactions |
| CLS | Unexpected visual layout movement; lower is better |
| Speed Index | How quickly visible content fills during a page load |

A Lighthouse report is a lab result for a particular environment. Device
mode, browser version, throttling, cache state, backend cold start and run-to-run
variation affect it. Compare like with like, preserve actual results and
use a reproducible set of runs. Real-user monitoring, independent production
security reviews and load testing remain distinct work.

Accessibility tests cover semantic roles, labels, disclosure, keyboard
activation, route focus and validation/status messages. Lighthouse checks only
a subset of accessibility; manual keyboard, contrast and screen-reader
verification still matter. See [ProjectCard.test.tsx](../client/src/components/ProjectCard/ProjectCard.test.tsx)
and [App.integration.test.tsx](../client/src/App.integration.test.tsx).
Reduced-motion styles are in [index.css](../client/src/index.css).

SEO-related source includes [index.html](../client/index.html),
[RouteMetadata](../client/src/components/RouteMetadata/RouteMetadata.tsx),
[robots.txt](../client/public/robots.txt) and
[sitemap.xml](../client/public/sitemap.xml). The static homepage has metadata
and the client updates route metadata; crawlers that do not execute
JavaScript may not observe client-generated detail metadata. Robots rules
are crawler guidance, not access control.

## 10. Evidence integrity audit

The project summary currently reports Day 19 manual production verification:

| Verification area | Reported result |
|---|---:|
| API integration | 9/9 checks |
| Security, HTTPS and SEO | 12/12 checks |
| End-to-end production journey | 12/12 checks |
| Total | 33/33 checks |

These are reported production checks, not a count of automated unit tests.
The current [project summary](project-summary.md) still says Not recorded for
final test results and final statement/branch/function/line coverage.
The production Lighthouse table in [performance.md](performance.md) also
says Not recorded for desktop/mobile results, despite a final status line
claiming performance measurements were recorded.

Do not fill gaps with estimates or recommended scores. Retrieve the actual
test output and production Lighthouse evidence. If unavailable, leave results
unrecorded and correct the contradictory status if documentation is updated
later. An implementation audit and configured budget are useful evidence,
but neither means the latest build has passed.

Suggested evidence table to fill only with actual results:

| Evidence | Result | Source/date/commit |
|---|---|---|
| Frontend tests (passed/failed) | Not recorded | |
| Backend tests (passed/failed) | Not recorded | |
| Real MongoDB tests | Not recorded | |
| Server coverage thresholds | Not recorded | |
| Current performance budget output | Not recorded | |
| Desktop/mobile Lighthouse | Not recorded | |

## 11. Interview questions and model answers

1. **Unit vs integration vs E2E?** Unit verifies isolated logic. Integration
   verifies interacting modules. E2E verifies a complete user flow through
   the relevant deployed stack; the project reports manual production journeys.
2. **Why mock the fetch function?** Control latency, success, invalid/empty
   results and failures to verify UI behavior deterministically. Mocked calls
   do not prove production connectivity.
3. **Why use a real database integration suite as well?** Mocks do not verify
   actual unique-index concurrency, schema constraints or driver query behavior.
4. **What are the backend coverage targets?** Statements 75, branches 80,
   functions 70 and lines 75 percent. The frontend coverage config does not
   explicitly enforce a threshold.
5. **Does check:release include performance and coverage?** No, these are
   separately runnable commands in the current package scripts.
6. **How do you test rate limiting without flooding production?** Inject small
   fixture limits into the isolated Express test app and assert the expected
   429 and non-persistence. Do not load-test the deployed service casually.
7. **What does CORS protect?** Browser cross-origin access; it is not identity
   verification, authorization, or a universal HTTP-client restriction.
8. **Why place body limits before persistence?** Reject oversized input before
   it reaches application persistence, and test that save was not invoked.
9. **How does your project handle errors securely?** Sanitized public error
   responses plus correlation IDs and structured server-side logging.
10. **What happens during shutdown?** Readiness becomes unavailable and new
    persistence work is rejected while the application shuts down resources.
11. **How do you know project details remain lazy?** The manifest analyzer
    checks for a dynamic entry outside the initial graph and fails the gate
    if it becomes eager.
12. **What does an HTTP 304 prove?** The conditional response can reuse a cached
    representation; not that zero backend work occurred.
13. **Why are historical bundle numbers insufficient to claim a speed gain?**
    A smaller measured size or passing budget is not a comparable runtime
    before-and-after benchmark; cold starts and device CPU/network matter.
14. **What if a Lighthouse accessibility score is high?** It is a useful
    automated signal, not a complete manual accessibility assessment.
15. **What can you claim confidently?** Implemented tests and controls,
    configured quality gates and budgets, plus the documented manual
    production verification. Final test counts/coverage/Lighthouse and
    independently measured performance gains need their own evidence.

## 12. Practical revision exercise

- Pick a reducer test, a UI integration test and a MongoDB test; explain their
  arrange/act/assert and what failures they detect.
- Explain why rate-limit and malformed-input tests also assert no storage call.
- Trace the source of each quality-gate command and distinguish coverage from
  test pass/fail results.
- Review the manifest analyzer and identify what would fail a budget check.
- Explain three security protections and their limitations.
- Explain the difference between reported manual production checks, current
  measured output, and historic baseline numbers.
- If repeating measurements, use local test databases and controlled browser
  checks; do not generate abusive production traffic or expose genuine contact
  data.

Completion means reviewing this guide and practising its source-linked interview
questions; no application logic, credentials, database data or dependencies
have been changed.
