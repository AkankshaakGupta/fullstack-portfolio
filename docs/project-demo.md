# Technical Project Demonstration and Interview Walkthrough

Day 20 — Step 7

Source audited: `3e675812e2fa986f0b3ebab1b6102f26bbca466d` (`master`).

This is a practical, time-boxed portfolio demonstration plan for a frontend
engineer interview, with optional full-stack details. Demonstrated behaviors
below are expected from inspected source and recorded production verification;
this document's creation did not exercise the live application.

- Repository: https://github.com/AkankshaakGupta/akanksha-gupta-portfolio
- Live portfolio: https://akanksha-gupta-portfolio-1.onrender.com/
- [Project summary](project-summary.md)
- [Architecture and request flows](architecture.md)
- [STAR interview stories](project-challenges.md)
- [Quality engineering guide](quality-interview-guide.md)

## 1. Present the right project

The portfolio is a personal full-stack application that showcases selected
professional contributions. The project cards describe previous engineering
work (Multiple Partial Capture, Runtime Configuration Manager, Transaction List
Optimization). They are not live payment or transaction-management features
inside the portfolio.

Use the portfolio itself to demonstrate React, TypeScript, accessibility,
API integration, MongoDB-backed project data, testing, and deployment. Say
which parts you implemented; do not equate your professional work with code
stored in this personal repository.

Positioning: frontend engineer with professional Angular/TypeScript experience
who built this React/Express/MongoDB project to extend full-stack knowledge.

## 2. Pre-interview preparation (10–15 minutes before the call)

- Synchronize the repository (check status first; do not overwrite local work).
- Open the public portfolio and wait for projects to load. The free hosted API
  may cold-start. Try the normal retry control if needed, not repeated reloads.
- Confirm the profile contact link points to the intended current professional
  profile before clicking or sharing it in an interview.
- Open a clean browser profile/window without distracting extensions and
  suppress private tabs/notifications. Share only the intended window.
- Open the GitHub architecture and STAR documents, plus the source files
  listed in Section 5. Have a short local fallback ready.
- Open developer tools only for the relevant request; hide unrelated
  headers, environment panels, cookies or private data. The API response for
  projects is public; contact submissions and secrets are not demo data.
- Prepare historical quality evidence with its actual scope and date/milestone.
  Do not run a long test/build suite live just to fill time.

Useful browser tabs:

| Tab | URL / artifact |
|---|---|
| Live homepage | https://akanksha-gupta-portfolio-1.onrender.com/ |
| Live project detail | https://akanksha-gupta-portfolio-1.onrender.com/projects/2 |
| GitHub repository | https://github.com/AkankshaakGupta/akanksha-gupta-portfolio |
| Source-linked architecture | [architecture.md](architecture.md) |
| Test and trade-off evidence | [quality-interview-guide.md](quality-interview-guide.md), [project-challenges.md](project-challenges.md) |

Production demo contact policy: do not submit real contact information, show
private submissions or attempt repeated writes. Use the empty/invalid form
validation demonstration (no valid API submission) and inspect existing tests
for successful/idempotent persistence. An optional fictional local submission
is described in [backend practice](backend-interview-guide.md).

## 3. Five-minute primary interview demo

| Elapsed time | Show | Main message |
|---|---|---|
| 0:00–0:30 | Homepage and project overview | Why this portfolio exists; personal project scope |
| 0:30–1:40 | Featured Work search, detail return, pagination | User experience, URL state and server-side querying |
| 1:40–2:35 | Network tab and shared contract/async hook | Trace one real request end to end |
| 2:35–3:35 | Contact validation + backend/repository source | Reliability, correct request handling and storage boundary |
| 3:35–4:35 | One test and performance gate | Quality evidence, not unsupported performance claims |
| 4:35–5:00 | Architecture and closing | Deployment, trade-offs and next improvements |

### 0:00–0:30 — introduction and portfolio overview

Open the live homepage. Show Hero, Skills and Featured Work briefly rather
than narrating every section.

Say, in your own words:

"I built this personal full-stack portfolio using React, TypeScript, Express
and MongoDB Atlas. It presents my professional work and also demonstrates how
I design a reusable, API-driven application. The frontend and backend are
deployed separately on Render, and they share TypeScript API contracts."

### 0:30–1:40 — project browsing workflow

In Featured Work:

1. Select React and enter configuration in Search Projects. Wait for results.
   With the documented seed data, the Runtime Configuration Manager project
   (ID 2) is the matching result.
2. Click View Details on its card to show the local, independently controlled
   disclosure. Click Open Project to navigate to /projects/2.
3. Click Back to portfolio. The previous portfolio search state should be
   restored when returning through the link. The source passes location.search
   to the detail route and uses it in the return link.
4. Reset Filters, set Projects per page to 1, and show Next / Previous
   with the page count. On the initial three-record seed data this spans three
   pages; use the actual visible total if the deployed database differs.
5. Optional, if time remains: enter a distinctive nonmatching term, show
   No matching projects found, clear it and restore a useful view.

Expected behavior is derived from [FeaturedWork](../client/src/components/FeaturedWork/FeaturedWork.tsx),
[ProjectCard](../client/src/components/ProjectCard/ProjectCard.tsx),
[Pagination](../client/src/components/ui/Pagination/Pagination.tsx),
[ProjectDetailsContent](../client/src/projectDetail/ProjectDetailsContent.tsx)
and [seed data](../server/src/data/projects.ts). Do not assume production
database contents without checking.

Talk track:

"Search, technology and paging live in the URL rather than being hidden in a
global state store. The frontend makes paginated requests and the server
handles filtering and ordering. The detail link preserves the browsing context.
I also made loading, empty and error states explicit instead of leaving the
user with a blank list."

### 1:40–2:35 — trace one API call

Open browser DevTools Network, select Fetch/XHR, and filter for projects/page.
Use a search or filter change to observe a fresh request. Inspect the Request
URL and Response of a public request only. If it is served from cache,
describe that honestly instead of claiming a new database read.

Illustrative request (proper parameter encoding is done by the frontend):

```http
GET /api/projects/page?page=1&pageSize=10&search=configuration&technology=React
```

Expected response shape, not a captured live response:

```json
{
  "items": [
    {
      "id": 2,
      "title": "Runtime Configuration Manager",
      "description": "Developed configuration management UI and runtime configuration loading features for enterprise applications.",
      "technologies": ["React", "TypeScript", "REST APIs"],
      "highlights": [
        "Developed configuration management UI features using React.",
        "Worked with environment-specific configuration loading.",
        "Implemented retry and fallback handling."
      ]
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 10,
    "total": 1,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

The example uses the matching source seed project; actual data and metadata
depend on the selected parameters and stored records.

Point out that:
- [shared contracts](../shared/src/index.ts) define the typed response,
  defaults and limits.
- [useProjectsPage](../client/src/hooks/useProjectsPage.ts) debounces the
  search term (300 ms) and delegates the asynchronous lifecycle.
- [useAsyncResource](../client/src/hooks/useAsyncResource.ts) cleans up obsolete
  requests, tracks request identity and exposes loading/success/error.
- [projectsApi](../client/src/services/projectsApi.ts) builds the relative URL,
  validates unknown JSON, and checks pagination metadata.
- [projectController](../server/src/controllers/projectController.ts) validates
  query parameters; the [Mongo repository](../server/src/repositories/mongoProjectRepository.ts)
  filters, orders, pages and counts documents.

Do not read all five files line by line. Show one focused portion from the
frontend hook and one API response, then draw the rest verbally.

```mermaid
flowchart LR
    URL["URL search state"] --> Hook["useProjectsPage"]
    Hook --> API["projectsApi"]
    API --> Controller["Express controller"]
    Controller --> Repository["Service / Mongo repository"]
    Repository --> DB["projects collection"]
```

### 2:35–3:35 — demonstrate validation and reliable contact submission

Go to Contact. Leave required fields empty, or supply invalid fictional form
input, and press Send Message to show field validation and focus/feedback.
Use Reset to restore the empty form. The client rejects invalid values
before sending a valid persistence request.

Show [ContactForm](../client/src/components/Contact/ContactForm.tsx) or
[Mongo contact repository](../server/src/repositories/mongoContactRepository.ts).
Describe the controlled fields, reducer-driven lifecycle, ref request lock,
and idempotency key. The unique database index reconciles concurrent keyed
retries rather than relying only on a disabled button.

Explain a modeled failure: the server might persist the record but the
browser could fail to receive confirmation. A retry with the same key and
same normalized values can return the original ID. A different body with
the same key is a conflict. These are deliberate risk-handling scenarios,
not reported real-customer incidents.

Do not expose live contact records or send a valid production enquiry during
the demonstration just to prove persistence. Instead open the corresponding
[real MongoDB test](../server/tests/mongo/database.mongo.integration.ts) and
find the concurrent HTTP retries test. It asserts one 201, one 200, the same
submission ID and one stored record.

### 3:35–4:35 — quality and engineering evidence

Choose one relevant test to explain by arrange, act and assert:

- Frontend focus: [App.integration.test.tsx](../client/src/App.integration.test.tsx)
  — the mocked API returns a failure, the user clicks Try Again, and the page
  recovers while retaining one main landmark.
- Full-stack focus: the real MongoDB concurrent retries test above.

Show the [quality commands](../package.json) and
[performance guide](performance.md), not lengthy terminal runs. The bundle
gate checks the initial JavaScript/CSS budgets and required deferred detail
entry. Historical measurements and actual results remain separate.

Reported evidence documented in earlier milestones:

| Scope | Recorded historical/report value |
|---|---|
| Day 16 frontend tests | 335 across 30 files |
| Backend reliability milestone tests | 345 across 25 files |
| Backend focused security run | 98 passed, overlaps ordinary backend tests |
| Real MongoDB milestone | 38 passed at that time; later retry regression added |
| Production manual verification | 9 API, 12 security/HTTPS/SEO, 12 E2E (33 checks reported passed) |

The [progress log](PROJECT_PROGRESS.md) records these milestone figures.
Final test counts, coverage and production Lighthouse figures are not recorded
in the final project summary/performance tables. Do not present older numbers
as latest output, combine overlapping suites, or claim manual E2E counts as
automated browser tests.

### 4:35–5:00 — close

Show the architecture diagram in [architecture.md](architecture.md), or
summarize the separation orally.

Suggested close:

"This project allowed me to apply my frontend experience to a complete
React and TypeScript application, including backend contracts, REST API
reliability, MongoDB persistence and deployment. I prioritized correctness
and testability. Current limitations include free-tier cold starts, a
small dataset, and the need for complete browser E2E automation,
production monitoring and independently measured runtime performance.
I would choose the next improvement based on observed usage and evidence."

Invite the interviewer to choose a deeper topic rather than crowding all of
the source into the short demo.

## 4. Optional 10-minute deep dive

Use only if the interviewer requests more detail.

| Extra duration | Topic | What to show |
|---|---|---|
| +1 min | Accessibility and user experience | Tab/Enter skip link, theme preference, accessible disclosure, mobile viewport |
| +1 min | Architecture | Backend app factory, dependency injection and repository boundary |
| +1 min | Persistence | Read-only local projects query or validator/index source; never show real contact data |
| +1 min | Resilience | Direct detail route, absent project, error/retry test; avoid disrupting live deployment |
| +1 min | Engineering trade-off | STAR story on duplicate route rendering, lazy failure or keyed concurrent retries |

For accessibility, Tab to Skip to main content on a fresh page and press Enter;
the main content receives focus. Select light, dark or system from the Theme
control. Explain that [ThemeProvider](../client/src/components/context/ThemeProvider.tsx)
persists preference and that native disclosure controls expose expanded state.
Use a narrow responsive viewport to illustrate reflow, not to claim a full
accessibility audit.

For failure handling, /projects/999999 is a reasonable not-found example
on the documented seed data (check the current database first); a static host
must handle the SPA route correctly. The client does not present retry as a
fix for a confirmed invalid/missing project. An unknown non-project path uses
the fallback route. Do not force API errors by interfering with production
services; show local tests for network and server failure.

## 5. Source files to bookmark

| Topic | File |
|---|---|
| Page composition and professional scope | [App.tsx](../client/src/App.tsx) |
| Route definitions and fallback | [AppRoutes.tsx](../client/src/AppRoutes.tsx) |
| Search, filters and page controls | [FeaturedWork.tsx](../client/src/components/FeaturedWork/FeaturedWork.tsx) |
| Asynchronous lifecycle | [useProjectsPage.ts](../client/src/hooks/useProjectsPage.ts), [useAsyncResource.ts](../client/src/hooks/useAsyncResource.ts) |
| Type contracts | [shared/src/index.ts](../shared/src/index.ts) |
| Contact validation and key retention | [ContactForm.tsx](../client/src/components/Contact/ContactForm.tsx) |
| Production startup | [server/src/index.ts](../server/src/index.ts) |
| Dependency injection / middleware | [server/src/app.ts](../server/src/app.ts) |
| MongoDB query | [mongoProjectRepository.ts](../server/src/repositories/mongoProjectRepository.ts) |
| Duplicate write arbitration | [mongoContactRepository.ts](../server/src/repositories/mongoContactRepository.ts), [ensureDatabase.ts](../server/src/database/ensureDatabase.ts) |
| Regression evidence | [App.integration.test.tsx](../client/src/App.integration.test.tsx), [database.mongo.integration.ts](../server/tests/mongo/database.mongo.integration.ts) |

## 6. Local fallback and rehearsal commands

Prepare this before the interview if you intend to show a local alternative.
Use your project-local MongoDB tools and actual local setup. Do not display
or modify production environment secrets, initialize Atlas or run destructive
commands while screen sharing.

Confirm the working tree is clean before synchronizing:

```powershell
git status
git pull --ff-only origin master
```

With dependencies already installed, verify that server/.env uses
local MongoDB settings based on the safe [example](../server/.env.example).
The local database listens at 127.0.0.1:27018. Build shared contracts if required
before launching the consumers.

```powershell
npm.cmd run build:shared
```

Terminal 1:

```powershell
npm.cmd run db:start
```

Terminal 2:

```powershell
npm.cmd --prefix server run dev
```

Terminal 3:

```powershell
npm.cmd run dev
```

The expected local frontend is http://localhost:5173/; the local backend is
http://127.0.0.1:4000/ when the documented ports are used. Vite proxies /api
requests to the backend. Use the exact URLs printed in the terminals if they
differ. Do not run database preparation or seeding for a rehearsal if local data
has already been prepared.

Read-only local health/project queries:

```powershell
$api = "http://127.0.0.1:4000"
Invoke-RestMethod "$api/api/health"
Invoke-RestMethod "$api/api/health/ready"
Invoke-RestMethod "$api/api/projects/page?page=1&pageSize=10&technology=React"
```

For a local seeded dataset, use the same browsing flow as the live demo.
Only demonstrate an actual write in an isolated local test/fictitious context,
if requested, with no real personal information.

If local dependencies are missing, install root, server and client dependencies
in advance using the documented development workflow. Do not spend the first
minutes of an interview installing packages.

## 7. If something goes wrong

| Problem | Response |
|---|---|
| Cold start or API loading | Acknowledge the free tier startup behavior, attempt the normal retry once, then move to the prepared local demo or source |
| Network or hosted site unavailable | Open the local fallback; if unavailable, explain source/test evidence rather than pretending a live demonstration worked |
| Search shows different results | Use the actual seeded data and query visible in the browser; do not force a predetermined result |
| Contact flow cannot be verified live | Show invalid form feedback and test source; do not create repeated real submissions |
| Interviewer wants latest metrics | Show actual retained results or explain final values are not recorded; use documented historical values with their milestone |
| Interviewer asks for private credentials/data | Explain architecture using configuration names and fictional records; do not share credentials, dashboard-private data or real contact submissions |

## 8. Interviewer's likely follow-ups

1. Where does React store project search and page state?
2. Why debounce search? How are obsolete requests handled?
3. Why are runtime guards necessary when using shared TypeScript contracts?
4. Walk through the router/controller/service/repository flow.
5. How does MongoDB prevent concurrent keyed duplicates?
6. How is the application tested without modifying actual production data?
7. Why did you choose offset pagination and when would a cursor approach help?
8. Which route is lazy-loaded, how is module failure handled, and how does
   the budget gate detect an eager import?
9. What happens when the free hosted backend is cold?
10. What would you improve with more users or a stronger operational budget?

Refer to [project-challenges.md](project-challenges.md) to practise answers
with evidence and limitations rather than unsupported numbers.

## 9. Rehearsal completion checklist

- Open the live website and verify readiness before the demo.
- Confirm the exact current profile link before an interview.
- Practise the 30-second introduction using your own words.
- Complete search, disclosure, detail return and pagination.
- Explain one project API response and its path through source.
- Demonstrate safe contact validation and explain the concurrency test.
- Show one existing test and distinguish test evidence from hypothetical
  outcomes and reported production checks.
- Explain one meaningful trade-off and current limitation.
- Time the primary demo: aim for five minutes, then stop.
- Practise a fallback if the network or hosted API is unavailable.
- Keep secrets, private messages and dashboards out of the screen share.

This revision guide creates a demonstration plan; it does not attest that the
demonstration has been performed, that the live site currently responds, or
that new tests, production writes or measurements were executed.
