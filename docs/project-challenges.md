# Project Challenges, Engineering Decisions and STAR Interview Answers

Day 20 — Step 6

Source audited: `9bbf9915d0b5ac290ef82507417a94373157975a` (`master`).
This is a study guide for discussing a personal full-stack portfolio. The stories
are suggested first-person interview answers based on the repository, documented
milestones and reported project work. Adapt them to what you personally did and
understood. Proposed failure scenarios are labelled as such; they are not claimed
to be incidents that affected real customers.

Related guides: [Architecture](architecture.md),
[Progress log](PROJECT_PROGRESS.md), [Performance](performance.md),
[Deployment](deployment.md), [Project summary](project-summary.md).

## 1. The STAR framework

| Part      | What to describe                                                      |
| --------- | --------------------------------------------------------------------- |
| Situation | The real problem, requirement or observed behavior                    |
| Task      | Your engineering goal and constraints                                 |
| Action    | Your diagnosis, implementation choices, alternatives and verification |
| Result    | The verified outcome or honestly qualified evidence                   |

Aim for 60–90 seconds for a primary answer. Spend most of the answer on the action:
why you chose the solution, what trade-off you accepted, and how you tested it.
Use a follow-up to discuss what you would improve.

Evidence labels used below:

- **Source verified**: code, tests or commit diff inspected.
- **Historical reported measurement**: a recorded result from an earlier project
  milestone. Not a fresh result from the current commit.
- **Reported production verification**: Day 19 manual checks recorded in the
  project documentation. Not an independently rerun automated suite.

## 2. Story selection

| Interview prompt                     | Suggested story                                                  |
| ------------------------------------ | ---------------------------------------------------------------- |
| Difficult bug you diagnosed          | Duplicate routing in the React bootstrap                         |
| Performance and scalable data access | Server-side pagination and request lifecycle                     |
| Reliability / concurrency            | Idempotent contact submissions                                   |
| Architecture / refactoring           | Shared contracts and MongoDB repository migration                |
| Error recovery / user experience     | Lazy module failure and Suspense recovery                        |
| Quality ownership                    | Coverage-driven regression tests                                 |
| Accessibility or investigation       | Contrast, reflow and contaminated Lighthouse measurements        |
| Deployment problem and ownership     | Missing TypeScript compiler dependency / frontend build recovery |

## 3. STAR 1 — Diagnose duplicate route rendering

**Evidence:** [Fix commit f9813c6](https://github.com/AkankshaakGupta/akanksha-gupta-portfolio/commit/f9813c65948d55e7c303913467c6557bfbfcf23e),
[main.tsx](../client/src/main.tsx),
[performance notes](performance.md),
[application integration tests](../client/src/App.integration.test.tsx).

- **Situation:** During pre-optimization review, main.tsx contained AppRoutes
  and a second Routes tree with the homepage, detail and fallback routes.
- **Task:** Establish one route tree and avoid attempting performance
  optimization on a structurally duplicated application.
- **Action:** Inspect the bootstrap, remove the redundant Routes block, retain
  the shared theme provider and BrowserRouter, keep AppRoutes as the single
  route definition, and check navigation/error behavior.
- **Result (source verified):** The historical diff removes the duplicated route
  tree. The current bootstrap has one AppRoutes instance. Application tests
  cover route behavior and one main landmark during recovery. The original
  pre-optimization measurements were not recorded, so no rendering-time or
  request-reduction percentage is claimed.

**Suggested answer:**

"When I reviewed the frontend before performance optimization, I noticed that
the React bootstrap mounted both the reusable AppRoutes tree and a second route
definition directly. That could render duplicate page structures for the same
URL. My goal was to fix the underlying structure before trying memoization.
I removed the extra Routes tree and retained a single routing configuration,
without replacing the theme or navigation setup. I then used the existing route
and application regression tests to protect behavior. The result is one route
tree in the current implementation. I would not claim a specific speed gain
because I did not have a comparable pre-fix measurement."

**Follow-up:** Why not disable StrictMode? The actual duplication was two
explicit route trees, not a reason to remove React's development checks.

## 4. STAR 2 — Move project discovery to the backend

**Evidence:** [Pagination implementation f16cfcf](https://github.com/AkankshaakGupta/akanksha-gupta-portfolio/commit/f16cfcf3d0812c48aaf6fd97e3a64f6315ef190e),
[contract correction cc5caae](https://github.com/AkankshaakGupta/akanksha-gupta-portfolio/commit/cc5caaed1fa3c3087dc04dae754423981a77aee2),
[project API](project-api.md), [useProjectsPage](../client/src/hooks/useProjectsPage.ts),
[its tests](../client/src/hooks/useProjectsPage.test.ts),
[Mongo project repository](../server/src/repositories/mongoProjectRepository.ts).

- **Situation:** Earlier project discovery filtered already-loaded project data
  in the browser. The portfolio needed an architecture that could retrieve a
  smaller result page while preserving the existing browse experience.
- **Task:** Add paginated, filtered project retrieval across React, the REST API
  and MongoDB without breaking existing routes or complete-list consumers.
- **Action:** Introduce shared query/result contracts and strict query
  validation, implement deterministic filter/sort/skip/limit/count operations
  in the repository, compute pagination metadata in the service, retain the
  previous list/detail endpoints, and migrate FeaturedWork to URL state and
  a 300 ms debounced resource hook. Use abort and request identity to handle
  rapidly changing input. Add integration regression tests.
- **Result (source verified):** The current homepage draws its items from
  the paginated endpoint rather than fetching all projects for local filtering.
  The Day 15 progress record reports release and performance gates passed
  after the corrective commit (historical reported outcome). The source seed is
  small; there is no measured production throughput gain.

**Suggested answer:**

"I had initially implemented local filtering for the portfolio's small project
list. I wanted to learn the full-stack implications of pagination while keeping
the same UI behavior. I introduced a shared typed query contract and a new
paginated endpoint, then moved filtering, deterministic sorting and counting
into the MongoDB repository. The UI kept its filters in the URL and used a
300 millisecond search debounce with cancellation and stale-result protection.
I retained the existing endpoints for compatibility and added tests across the
UI and backend. The resulting flow transfers a bounded page rather than relying
on the full collection for homepage browsing. The Day 15 checks were recorded
as passing, but I would need larger representative data and measured query
plans before claiming a numerical speed or scale improvement."

**Follow-up:** Why offset pagination? It provides straightforward page numbers.
Large offsets, broad case-insensitive substring matching and separate count
queries can become costly. Consider cursor pagination and appropriate search
indexes only when evidence warrants the additional complexity.

## 5. STAR 3 — Handle ambiguous and concurrent contact retries

**Evidence:** [Backend reliability commit 1369167](https://github.com/AkankshaakGupta/akanksha-gupta-portfolio/commit/1369167c914c88fe3e8903b9de4033aad44d01e7),
[Concurrent HTTP retry test 782b600](https://github.com/AkankshaakGupta/akanksha-gupta-portfolio/commit/782b600d0dc56550c3fd3c9e04fcb497556b624c),
[ContactForm](../client/src/components/Contact/ContactForm.tsx),
[Mongo contact repository](../server/src/repositories/mongoContactRepository.ts),
[Database constraints](../server/src/database/ensureDatabase.ts),
[API/data decisions](api-data-management.md).

- **Situation (design risk, not a reported customer incident):** A contact
  request may be persisted even if the response times out. A retry or two
  concurrent identical requests may create duplicate submissions.
- **Task:** Support safe keyed retries across client, HTTP handling and
  persistence while remaining backward-compatible with unkeyed clients.
- **Action:** Retain the request key for an unconfirmed form result and rotate
  it if the values change. Independently validate the key and contact input
  on the server. Add a unique partial MongoDB index on the key. Attempt
  insertion, catch a duplicate-key error, fetch the existing keyed submission,
  compare normalized values, and replay its ID or return a conflict.
  Add a real MongoDB integration test sending two concurrent HTTP requests.
- **Result (source verified):** The test asserts one 201 and one 200, the same
  submission ID in both responses, and exactly one matching persisted document.
  These are implemented assertions, not a fresh test execution for this guide.
  Key reuse with different values yields 409.

```mermaid
sequenceDiagram
    participant A as Request A
    participant B as Request B
    participant D as MongoDB uniqueness constraint
    A->>D: Insert with key
    B->>D: Insert with same key
    D-->>A: Write accepted
    D-->>B: Duplicate key
    Note over B,D: Read existing record and verify values
    D-->>B: Existing submission ID
    Note over A,B: One 201 and one 200; same ID
```

The order of the winning request is illustrative; either concurrent request
can win. The logic applies to keyed submissions rather than all repeated
content. It does not establish exactly-once distributed processing.

**Suggested answer:**

"A challenging reliability case I addressed was the ambiguous outcome of a
contact form submission. A timeout does not prove that the server did not
write the record. I added a stable idempotency key in the client and persisted
uniqueness at the database boundary rather than relying only on a disabled
submit button or an in-memory flag. If a retry hits the same key, the
repository compares the normalized values and returns the original submission
ID for matching data, or 409 for conflicting data. I added a real MongoDB
integration test that sends two concurrent requests and checks for one 201,
one 200, one persisted record and a shared ID. The design protects keyed
retries across concurrent requests; it is not a claim of general exactly-once
processing."

**Follow-up:** Why not read first and insert second? Concurrent callers can both
observe no record before either writes. The database unique index arbitrates
the race at insertion.

## 6. STAR 4 — Evolve persistence and contract boundaries

**Evidence:** [Shared contracts refactor 7f61bc0](https://github.com/AkankshaakGupta/akanksha-gupta-portfolio/commit/7f61bc0799ac0bc14f3f1b8d99fe8168f946cf1d),
[MongoDB integration a2b11f1](https://github.com/AkankshaakGupta/akanksha-gupta-portfolio/commit/a2b11f1326b65d7a00b25f551a5ae8d5334a78d1),
[Shared contracts](../shared/src/index.ts),
[Application factory](../server/src/app.ts),
[Production entry point](../server/src/index.ts),
[Database constraints](../server/src/database/ensureDatabase.ts),
[Real MongoDB tests](../server/tests/mongo/database.mongo.integration.ts).

- **Situation:** The portfolio originally used simpler backend persistence and
  separately maintained frontend/backend data models while evolving into a
  deployed full-stack application.
- **Task:** Establish a persistent storage boundary without coupling UI or
  use-case logic directly to a database.
- **Action:** Introduce the shared local TypeScript contracts package; split
  HTTP controllers, services and repository interfaces; inject explicit
  MongoDB-backed implementations at production startup; map database
  documents to public representations; add database validators, stable
  project seed IDs and unique indexes. Keep mock and alternative repositories
  for isolated tests.
- **Result (source verified):** Both packages consume the same contract package.
  The production entry point injects real MongoDB repositories. Tests cover
  schema constraints, seeding and persistence. Day 19 reports Atlas connectivity
  and production verification. This establishes persistent application data, not
  a migration of existing historical JSON contact records.

**Suggested answer:**

"As the portfolio developed beyond the original simple implementation, I
wanted to avoid duplicating API models and tying business logic to a specific
storage layer. I moved shared request and response types into a TypeScript
package and kept controllers, services and repositories separate. I used the
native MongoDB driver behind the repository interfaces, added schema
validators and unique application IDs, and retained alternative repository
implementations for tests. This let me change persistence without exposing
MongoDB-specific details to frontend components. The deployed architecture
uses Atlas and the API; runtime validation is still required because TypeScript
types do not guarantee actual incoming JSON is valid."

**Follow-up:** Why not add an ORM/ODM? The native driver plus a small repository
and explicit validators was adequate for this deliberately small document
model. It trades automatic mapping/validation features for explicit control.

## 7. STAR 5 — Defer route code without sacrificing recovery

**Evidence:** [Lazy route commit a08a033](https://github.com/AkankshaakGupta/akanksha-gupta-portfolio/commit/a08a0332a9c8b2a149e29dfe36c21ff1f78b700b),
[Module recovery e1140e3](https://github.com/AkankshaakGupta/akanksha-gupta-portfolio/commit/e1140e3ae172ab53ad1f15b5b9d629fbd8efff91),
[ProjectDetailsPage](../client/src/projectDetail/ProjectDetailsPage.tsx),
[RouteErrorBoundary](../client/src/components/ui/RouteErrorBoundary/RouteErrorBoundary.tsx),
[Loading test](../client/src/projectDetail/ProjectDetailsPage.loading.test.tsx),
[Failure test](../client/src/projectDetail/ProjectDetailsPage.failure.test.tsx),
[Bundle evaluator](../client/scripts/bundle-budgets.mjs).

- **Situation:** Project-detail content was initially eagerly included, although
  users may never navigate to a detail route. A lazy import also introduces
  distinct loading and failure conditions.
- **Task:** Defer detail content without losing navigability, the main landmark,
  or a useful failure recovery path.
- **Action:** Preserve a lightweight eager route shell, lazy-load the detail
  content, add Suspense fallback and a module error type. Distinguish module
  failures from render failures and API failures. Offer a full page reload for
  module failures (not a guaranteed recovery), normal render retry for render
  failures and feature-specific API retry for retryable requests. Add loading
  and error regression tests. Enforce deferred entry and size limits through
  Vite manifest analysis.
- **Result:** Source confirms the deferred detail implementation and budget
  requirement. [Historical Day 14 record](performance.md) lists initial JS
  raw 280.38 KiB, estimated gzip 87.67 KiB, and initial CSS gzip 4.50 KiB.
  Configured limits are 320, 100 and 6 KiB respectively. These logged values
  are not final Day 20 results or a before-and-after speedup.

**Suggested answer:**

"I separated the detail route content from the initial application bundle while
keeping an accessible route shell eager. Suspense handles the pending module,
but I discovered that resetting an error boundary is not a reliable way to
recover a rejected lazy import. I distinguished module failures, ordinary
rendering failures and API failures so the UI can offer appropriate recovery.
I then made the separation verifiable with a manifest-based performance gate
and regression tests. A historically recorded initial bundle was within the
configured size budgets. I would not convert the bundle numbers into a page
speed improvement without comparable measurements."

## 8. STAR 6 — Quality ownership through targeted regressions

**Evidence:** [Frontend regression commit e7ae41a](https://github.com/AkankshaakGupta/akanksha-gupta-portfolio/commit/e7ae41abbdaef6c2fd64ae20a157b97a2751d728),
[Backend reliability commit 1369167](https://github.com/AkankshaakGupta/akanksha-gupta-portfolio/commit/1369167c914c88fe3e8903b9de4033aad44d01e7),
[Progress log](PROJECT_PROGRESS.md),
[Reducer tests](../client/src/reducers/contactFormReducer.test.ts),
[Contact tests](../client/src/components/Contact/ContactForm.test.tsx),
[Application integration tests](../client/src/App.integration.test.tsx),
[Security integration tests](../server/tests/security.integration.test.ts).

- **Situation:** As the portfolio gained async behavior, filtering, accessibility,
  persistence and security controls, passing happy-path tests alone did not
  establish regression resilience.
- **Task:** Target meaningful uncovered behavior and separate controlled
  component/HTTP scenarios from real-storage integration.
- **Action:** Expand tests for reducer state transitions, keyboard/disclosure,
  validation and errors, mounting/routing, network failure and retry, and
  MongoDB uniqueness/concurrent keyed requests. Configure backend coverage
  thresholds, local release, security and performance gates. Keep a guarded
  disposable database for real-MongoDB tests.
- **Result (historical reported measurements):** The progress log documents
  335 frontend tests across 30 files, 345 backend tests across 25 files, a
  focused security run of 98 tests, and a real MongoDB run of 38 tests at the
  backend milestone. A later commit added another concurrent HTTP test, so the
  historical count must not be presented as the final test count. The security
  run overlaps the ordinary backend suite; do not add all counts together.

| Metric     | Day 16 frontend coverage | Backend reliability milestone coverage |
| ---------- | -----------------------: | -------------------------------------: |
| Statements |                   86.13% |                                 79.89% |
| Branches   |                   86.28% |                                 89.24% |
| Functions  |                   85.96% |                                 77.96% |
| Lines      |                   86.54% |                                 80.13% |

The backend milestone documents a passed release gate and records coverage
above configured backend thresholds; the current final coverage placeholders
in the project summary remain unrecorded. These earlier milestone figures
show testing progression without implying final Day 20 values.

**Suggested answer:**

"As the application became more complex, I reviewed meaningful gaps rather
than chasing coverage alone. I added tests for form state transitions, keyboard
interaction, retry handling, server-filtered requests and database integrity.
I used mocked dependencies for deterministic UI and API scenarios, and a
guarded local MongoDB database for integrity and concurrency scenarios. The
progress notes record 335 frontend tests and 345 backend tests at the relevant
milestones, with frontend statement coverage of 86.13% and backend statement
coverage of 79.89%. Those are historical recorded results, not current test
counts. My goal was to make expected behavior verifiable across changes, rather
than claim that a coverage percentage guarantees correctness."

## 9. STAR 7 — Investigate accessibility and misleading performance measurements

**Evidence:** [Accessibility and SEO commit fbebef8](https://github.com/AkankshaakGupta/akanksha-gupta-portfolio/commit/fbebef8417d37da9d9540cda5ecd15a75ddcf22b),
[Day 18 accessibility and performance report](accessibility-performance-seo.md),
[Accessibility CSS tests](../client/src/styles/accessibility.test.mjs),
[Application tests](../client/src/App.integration.test.tsx).

- **Situation:** Day 18 identified contrast/reflow gaps and high lab Total
  Blocking Time. The historical mobile Lighthouse run also showed a browser
  extension content script consuming a large share of measured execution
  time. The audit conditions did not isolate the application accurately.
- **Task:** Fix meaningful accessibility issues and avoid optimizing the
  application against misleading benchmark data.
- **Action:** Use theme-aware colors, contrast assertions and global reduced
  motion styling. Remove the fixed viewport minimum, improve narrow-screen
  controls and touch targets, and test keyboard/navigation behavior.
  Review the Lighthouse execution breakdown and use extension-free
  benchmarking conditions before claiming a performance improvement.
  Retain original measurements as contaminated historical data.
- **Result (historical reported evidence):** The Day 18 report records
  initial desktop/mobile Lighthouse performance 66/65 and accessibility 96/96;
  TBT 2790 ms desktop and 11230 ms mobile. It reports related accessibility
  and responsive tests passing, including 112 tests across 7 files in one
  focused run. Specific CSS and tests exist in source. It does not record
  final Lighthouse values. The initial extension-contaminated report cannot
  establish an application-only performance regression or post-fix gain.

**Suggested answer:**

"During the accessibility and performance review, I found that a good audit
number did not mean every component was correct. I addressed theme contrast,
reduced-motion behavior and narrow viewport reflow, and wrote regression
checks for the relevant CSS and interactions. While investigating high
main-thread blocking, the report showed browser-extension interference. I
separated that contaminated result from application measurements and documented
extension-free conditions for a reproducible rerun. I can show the implemented
fixes and earlier test results; I cannot claim a final Lighthouse score or
a measured performance improvement because the final numbers were not recorded."

**Follow-up:** What would you do next? Run repeated comparable measurements
with extensions disabled, distinguish backend startup from frontend execution,
and record verified desktop/mobile outcomes alongside manual accessibility checks.

## 10. STAR 8 — Resolve a hosted frontend build failure

**Evidence:** [Frontend build script restoration 498039c](https://github.com/AkankshaakGupta/akanksha-gupta-portfolio/commit/498039c0f51422576a8b8ffe6d6c5d6c45f85ece),
[Root package scripts](../package.json),
[Client scripts](../client/package.json),
[Server scripts](../server/package.json),
[Deployment record](deployment.md),
[Project release summary](project-summary.md).

- **Situation (reported Day 19 errors):** A hosted build installed client
  dependencies but invoked the root shared build, which runs TypeScript through
  npm exec --prefix server. The log said the invoked tsc was not the TypeScript
  compiler. A later local frontend build reported missing vite/client and node
  declaration files. The monorepo needs both consumers' dependencies and
  the shared compiler/build sequence, not just the client install.
- **Task:** Make the deployment path use the project's installed compiler and
  preserve shared contracts and production build order.
- **Action:** Diagnose the npm prefix and dependency-install context, distinguish
  missing declaration packages from source type errors, ensure the server's
  installed TypeScript compiler is available when building shared contracts, and
  install required client dependencies before its production build. Restore
  the client's missing build script; the linked commit specifically adds
  `tsc -b && vite build`. Keep repository-root build context because shared
  source is outside client/. Verify deployment and integration after correction.
- **Result:** The source diff proves restoration of the build script. The
  deployment record and user report confirm deployment and nine API integration
  checks, with the Day 19 total of 33 manual checks reported passed. The exact
  successful dashboard build command is not captured in the inspected repository.
  Do not attribute every dashboard setting fix to the build-script commit.

**Suggested answer:**

"One practical deployment issue came from the shared package build. The hosted
frontend build installed the client dependencies but our shared compiler command
looked for TypeScript in the server package, so it did not execute the expected
compiler. I traced the prefix and package dependencies instead of treating the
message as an application TypeScript syntax error. I made sure the required
compiler and client type dependencies were installed, preserved the root build
context and restored the frontend build script. The deployment then succeeded
according to the release verification, and nine frontend-to-API checks were
reported successful. The commit specifically records the restored script; I
would use the actual hosting dashboard if asked for the precise final build
command."

**Follow-up:** Why not install TypeScript globally? A reproducible build should
use project-pinned dependencies and an explicit install/build sequence, rather
than relying on a developer machine's global compiler.

## 11. Decision register (and alternatives to explain)

| Decision               | Chosen approach                                      | Alternative                                    | Why / trade-off                                                                                        |
| ---------------------- | ---------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| State ownership        | Local state, reducers, URL state, theme context      | Redux/global store                             | Small feature scope; fewer dependencies, but choose a different store if cross-feature state grows     |
| API boundary           | Shared types plus runtime guards                     | Independent models or unchecked assertions     | Consistency and runtime protection; shared build dependency must be managed                            |
| Project query          | Offset paging and literal search                     | Cursor paging/search index                     | Straightforward navigation; large offsets and broad search may scale poorly                            |
| Persistence            | Native MongoDB driver behind repositories            | ODM/Mongoose                                   | Explicit operations and test injection; more manual data modeling                                      |
| Contact retry          | Database unique key with normalized-value comparison | Disable button or in-memory deduplication only | Database arbitration handles concurrent keyed requests; key lifecycle needs policy if semantics change |
| Rendering optimization | Targeted memo, stable references, deferred route     | Memoize everything                             | Measure before optimizing; caching references does not remove all renders                              |
| Error recovery         | Separate API, rendering and module failure paths     | One generic catch/retry                        | More accurate feedback; more scenarios to test                                                         |
| Hosting                | Separate Render site/API plus Atlas                  | Single paid all-in-one service                 | Affordable separation; cold starts, proxy and free-tier constraints remain                             |

## 12. Evidence register and claim boundaries

| Claim                                   | Evidence                                                 | Wording to use                                                                                |
| --------------------------------------- | -------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Portfolio deployed                      | [Day 19 documentation](deployment.md)                    | Deployed React/Express/MongoDB portfolio; manual verification reported                        |
| 33 production checks                    | [Project summary](project-summary.md)                    | 9 API, 12 security/HTTPS/SEO and 12 end-to-end checks reported passed                         |
| Historical automated tests and coverage | [Progress log](PROJECT_PROGRESS.md)                      | State the milestone and scope; avoid reporting as current or combining overlapping suites     |
| Bundle size within budget               | [Day 14 performance record](performance.md)              | Historical raw/gzip local estimates relative to configured limits                             |
| Duplicate routing removed               | f9813c6 diff                                             | Single routing tree; no measured speedup claimed                                              |
| Concurrent retry safety                 | 782b600 test and unique partial index                    | Implementation/test asserts one persisted keyed submission, not total exactly-once processing |
| Final coverage/Lighthouse               | Current summary and performance report show placeholders | Not recorded; obtain actual measurement before making a claim                                 |

Do not claim the portfolio serves enterprise payments traffic, uses full CRUD,
authentication, microservices, an automated complete browser E2E suite, a
formal security audit, or a proven high-throughput architecture. Clearly
separate professional projects represented as portfolio content from the
portfolio application itself. Do not add figures from unrelated employment
projects to the portfolio's metrics.

## 13. Interview practice

1. Pick the three stories most relevant to the role: for a frontend-focused
   interview, prioritize duplicate routing, lazy loading/recovery, and
   server-side project discovery.
2. Practise idempotency and repository layering for a full-stack or backend
   follow-up. Be clear about the difference between a modeled risk and a
   real incident.
3. Explain the exact before-and-after code in one historical commit.
4. Answer: What did you try? What did you reject? Why? How did you verify?
5. State a real limitation and the evidence needed to justify a next step.
6. Record a 60–90 second answer for each selected story and listen for
   unsupported metrics or ambiguous ownership claims.
7. Be ready to open the relevant source/test if the interviewer asks for
   evidence. Reproduce with local fictional data only when necessary.

**Step 6 completion:** Review at least three primary STAR stories, practise the
follow-up trade-offs, and check every claimed result against the evidence
register. This document-only step did not change application code, deploy or
rerun tests, access live MongoDB, or measure a new Lighthouse result.
