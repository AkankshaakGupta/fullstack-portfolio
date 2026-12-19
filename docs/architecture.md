# Full-Stack Architecture Walkthrough

Day 20 — Step 2

Source audited: `bf0a001533b8b298ac84f1ee4e7a8dae8d6197ec` (`master`).
This document describes the inspected implementation rather than a proposed redesign.

- [Live portfolio](https://akanksha-gupta-portfolio-1.onrender.com/)
- [Deployment documentation](deployment.md)
- [Performance documentation](performance.md)
- [Project summary](project-summary.md)

## 1. Architecture overview

The application is a full-stack TypeScript portfolio organised into three code areas:
the React frontend, the Express backend, and a framework-independent shared
contracts package.

```mermaid
flowchart TD
    Browser["Browser"] --> FE["React SPA / Render Static Site"]
    FE -->|Relative /api requests| BE["Express API / Render Web Service"]
    BE --> DB["MongoDB Atlas"]
    Shared["Shared TypeScript contracts"] -.-> FE
    Shared -.-> BE
```

The frontend uses relative API endpoints. During local development, Vite proxies
`/api` to the Express server on port 4000. The production architecture uses the
same-origin API routing documented in the deployment guide. The browser never
connects directly to MongoDB; credentials are configured on the backend.

This is a modular application with a separately deployed frontend and backend,
not a distributed microservices architecture.

## 2. Source map and responsibilities

| Source                                                                            | Responsibility                                                               |
| --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| [client/src/main.tsx](../client/src/main.tsx)                                     | React root, StrictMode, theme provider, browser router                       |
| [client/src/AppRoutes.tsx](../client/src/AppRoutes.tsx)                           | Homepage, project details, fallback route, focus and error boundary          |
| [FeaturedWork.tsx](../client/src/components/FeaturedWork/FeaturedWork.tsx)        | Project controls and result presentation                                     |
| [useProjectsPage.ts](../client/src/hooks/useProjectsPage.ts)                      | Debounced search and loading paginated projects                              |
| [useAsyncResource.ts](../client/src/hooks/useAsyncResource.ts)                    | Async loading state, cancellation, retry and protection from stale responses |
| [projectsApi.ts](../client/src/services/projectsApi.ts)                           | Relative project API requests and runtime response validation                |
| [ContactForm.tsx](../client/src/components/Contact/ContactForm.tsx)               | Form state, validation, accessible feedback and submission lifecycle         |
| [contactApi.ts](../client/src/services/contactApi.ts)                             | Contact POST, idempotency header, response validation                        |
| [server/src/index.ts](../server/src/index.ts)                                     | Configuration, database connection, repository injection and HTTP lifecycle  |
| [server/src/app.ts](../server/src/app.ts)                                         | Express application factory, middleware and route registration               |
| [projectController.ts](../server/src/controllers/projectController.ts)            | Project HTTP parameters, status codes and responses                          |
| [contactController.ts](../server/src/controllers/contactController.ts)            | Contact HTTP validation, success and conflict responses                      |
| [projectService.ts](../server/src/services/projectService.ts)                     | Project use cases and pagination metadata                                    |
| [contactService.ts](../server/src/services/contactService.ts)                     | Contact validation, creation and persistence coordination                    |
| [mongoProjectRepository.ts](../server/src/repositories/mongoProjectRepository.ts) | Project database queries and mapping                                         |
| [mongoContactRepository.ts](../server/src/repositories/mongoContactRepository.ts) | Contact persistence and duplicate-key reconciliation                         |
| [ensureDatabase.ts](../server/src/database/ensureDatabase.ts)                     | Validators, unique indexes and preflight integrity checks                    |
| [shared/src/index.ts](../shared/src/index.ts)                                     | Common API models, discriminated unions and validation limits                |

## 3. Frontend architecture

The application root wraps its routes in a browser router and a theme provider.
The homepage is composed of separate UI sections. The detail route loads a
lightweight shell immediately, then imports its content through React.lazy and
Suspense. The route error boundary handles rendering and lazy module failures;
API failures are handled by feature-specific resource state.

State lives where it is needed:

- Theme preference is shared through context and persisted in localStorage.
- Project search, filtering, page and page size are represented by URL search
  parameters. A detail page can preserve the previous portfolio query on return.
- The contact form uses a reducer; field validation is derived from form values.
- Asynchronous project data is handled by a dedicated hook rather than a global
  store. Loading, success and error are distinct states.

Why not Redux? The state ownership boundaries are clear and the application does
not have enough cross-feature state to justify an additional global state
management dependency.

## 4. Workflow A: project discovery

Example illustrative request:

```http
GET /api/projects/page?page=1&pageSize=10&search=configuration&technology=React
```

(Use the live API or a local environment to observe the actual response.)

```mermaid
sequenceDiagram
    participant U as Visitor
    participant F as FeaturedWork
    participant H as useProjectsPage
    participant A as projectsApi
    participant C as Express controller
    participant S as Project service
    participant R as MongoDB repository
    participant D as projects collection
    U->>F: Search or change filter
    F->>H: Normalised URL query
    H->>H: Debounce search (300 ms)
    H->>A: Load page with AbortSignal
    A->>C: GET /api/projects/page
    C->>C: Validate and normalise parameters
    C->>S: listProjectsPage(query)
    S->>R: findPage(query)
    R->>D: Filter, sort, skip, limit; count matching documents
    D-->>R: Documents and total
    R-->>S: Public project items and total
    S-->>C: Items and pagination metadata
    C-->>A: HTTP 200 JSON
    A-->>H: Runtime-validated response
    H-->>F: Latest resource state
    F-->>U: Results, empty state or error feedback
```

### Implementation details

1. `FeaturedWork` reads and updates URL parameters. Changing a filter or search
   resets the page; typing updates the current history entry instead of adding
   an entry for every keystroke.
2. `useProjectsPage` debounces search for 300 ms and waits for the latest search
   value before sending its matching request.
3. `useAsyncResource` aborts old requests when dependencies change or a component
   unmounts. Request identity and an active flag prevent an obsolete response
   from replacing newer UI state. Retrying starts another attempt.
4. `projectsApi` serialises query parameters, rejects HTTP errors, validates
   unknown JSON with runtime guards, and checks returned page/page-size metadata.
5. `projectController` validates the incoming query. The shared defaults are
   page 1, page size 10; the maximum allowed page size is 25. Bad input receives
   a structured HTTP 400 response.
6. The MongoDB repository matches technology and performs literal,
   case-insensitive search across title, description and technologies.
   Regex metacharacters are escaped. It sorts by application ID and executes
   the paginated query and count in parallel.
7. The project mapper exposes application fields and omits MongoDB's internal
   `_id`. The service calculates total pages and navigation flags.
8. Successful project responses allow private caching for 60 seconds and
   revalidation; ETag behavior is covered by integration tests.

A valid search with no matches is not a failure: it returns an empty collection
with pagination metadata and the UI shows an empty state. Invalid project IDs
return 400; missing valid IDs return 404.

## 5. Workflow B: contact submission

```mermaid
sequenceDiagram
    participant U as Visitor
    participant F as ContactForm
    participant A as contactApi
    participant C as Express controller
    participant S as Contact service
    participant R as MongoDB repository
    participant D as contact_submissions
    U->>F: Submit valid form
    F->>F: Lock request; normalise values; obtain key
    F->>A: Submit values with key
    A->>C: POST /api/contact + Idempotency-Key
    C->>S: Validate key; create submission
    S->>S: Validate body; create ID and timestamp
    S->>R: save(submission, key)
    R->>D: insertOne
    alt New acknowledged write
        D-->>R: Insert acknowledged
        R-->>S: New submission ID
        S-->>C: Created
        C-->>A: HTTP 201
    else Duplicate key with same values
        D-->>R: Duplicate key
        R->>D: Find existing submission by key
        R-->>S: Original submission ID
        S-->>C: Replayed
        C-->>A: HTTP 200
    else Duplicate key with different values
        D-->>R: Duplicate key
        R->>D: Find existing submission by key
        R-->>C: Conflict via service
        C-->>A: HTTP 409
    end
    A-->>F: Validated result
    F-->>U: Accessible success or failure feedback
```

The form prevents immediate concurrent requests with an AbortController reference
and disables controls during submission. It retains the idempotency key for an
unconfirmed submission so a retry with unchanged values reuses the key. Changing
the form, resetting it, or receiving confirmed success clears the pending key.
The client timeout is 15 seconds; an aborted request does not prove that the server
did not persist the message.

The service validates the request independently of the frontend, generates an
application UUID and an ISO timestamp, and calls a repository interface. MongoDB
is the source of truth for persistence. A unique partial index on the
`idempotencyKey` field prevents duplicate keyed inserts under concurrent retries.
The repository checks the existing record's contact values before accepting a
replay.

| Result                              | HTTP status              |
| ----------------------------------- | ------------------------ |
| Newly created submission            | 201                      |
| Same key and same normalised values | 200, original ID         |
| Same key and different values       | 409                      |
| Invalid input or invalid key        | 400                      |
| Rate limit exceeded                 | 429                      |
| Unexpected persistence error        | 500, safe public message |

The API currently permits submissions without an idempotency key; duplicate
protection based on that key applies to keyed submissions, not every possible
contact request. This is not a distributed exactly-once processing guarantee.

## 6. Backend layering and dependency injection

```mermaid
flowchart TD
    HTTP["HTTP request"] --> Middleware["Middleware"]
    Middleware --> Routes["Router"]
    Routes --> Controller["Controller"]
    Controller --> Service["Service"]
    Service --> Interface["Repository interface"]
    Interface --> Mongo["MongoDB implementation"]
    Mongo --> Collections["MongoDB collections"]
    Interface -.-> Memory["Test/development implementation"]
```

- Middleware handles cross-cutting concerns: security headers, request
  context/logging, CORS, shutdown checks, route rate limiting and JSON parsing.
- Routers match HTTP methods/paths. Controllers translate requests and
  operation results into HTTP responses.
- Services own operation rules and coordinate persistence; repositories perform
  storage-specific operations.
- The repository interface keeps service code independent of MongoDB-specific
  APIs. The application factory can receive alternative repositories and
  readiness checks for isolated tests.
- Production startup in `server/src/index.ts` explicitly connects to MongoDB
  before starting the HTTP listener and injects the real MongoDB repositories.
  The factory defaults are not the production storage architecture.
- A separate readiness endpoint checks database readiness with a bounded ping.
  Shutdown handling stops accepting new operations, closes the HTTP server and
  releases the MongoDB connection.

## 7. MongoDB and shared contracts

The application uses the native MongoDB driver with two collections:

| Collection          | Data                                                                         | Key constraints                                                   |
| ------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| projects            | Portfolio project ID, title, description, technologies, highlights           | Unique application ID                                             |
| contact_submissions | Application ID, contact fields, creation timestamp, optional idempotency key | Unique application ID and unique partial index on idempotency key |

Database initialization applies strict schema validation, checks existing
documents and adds the required indexes. The separate production initialization
script prepares the database and seeds projects. Ordinary server startup does
not recreate or reseed the collections.

The local package `@portfolio/contracts` (source in `shared/src/index.ts`)
defines project types, pagination metadata, contact DTOs, shared field limits
and discriminated response unions. Both packages consume it through the local
dependency, so the shared package must be built before compiling consumers.
TypeScript checks compile-time compatibility; runtime guards on the frontend,
server validators and MongoDB schema rules still provide necessary runtime
checks. Do not assume TypeScript alone validates untrusted JSON.

## 8. Test and deployment boundaries

| Evidence                                                                  | Source                                                                                         |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Frontend navigation, loading, error recovery, form submission and filters | [App.integration.test.tsx](../client/src/App.integration.test.tsx)                             |
| Backend paginated queries, validation, caching and resilience             | [projectPagination.integration.test.ts](../server/tests/projectPagination.integration.test.ts) |
| Real MongoDB seeding, constraints, persistence and concurrent retries     | [database.mongo.integration.ts](../server/tests/mongo/database.mongo.integration.ts)           |

These tests are implemented in the inspected source. This documentation-only
step did not rerun them or independently reverify production. Recorded manual
deployment verification is in the project summary and deployment documentation.
Final measured coverage, Lighthouse scores and quality-gate output must come from
actual reports, not estimates.

## 9. Design trade-offs and next improvements

| Decision                               | Benefit                                        | Limitation or next improvement                                                                                        |
| -------------------------------------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Client-rendered SPA                    | Simple deployment and reusable UI              | Client-side route metadata is not server-rendered; social bots may not run JavaScript                                 |
| URL-based project controls             | Shareable and restorable browse state          | Validate and normalise query parameters                                                                               |
| Offset pagination                      | Simple UI and page navigation                  | Large offsets and broad regex searches can be expensive; profile real data before cursor pagination or search indexes |
| Separate repository layer              | Testability and isolation from HTTP concerns   | Additional abstraction; keep contracts small                                                                          |
| Native driver plus database validators | Explicit data access and integrity rules       | Schema evolution must be managed deliberately                                                                         |
| Shared local contracts package         | Consistent API shapes and field limits         | Build ordering and runtime validation remain necessary                                                                |
| Database-backed idempotency            | Safe reconciliation of ambiguous keyed retries | Does not prevent all repeated messages; retention and privacy policies may need expansion                             |
| Free hosted services                   | Low-cost portfolio access                      | Cold starts and resource restrictions; not proof of high-traffic capacity                                             |

Do not describe the portfolio as a microservices platform, an enterprise-scale
load-tested system, or evidence of a measured performance gain without the
corresponding architecture or data.

## 10. Interview walkthrough (practice, not a script to memorise)

**60–90 second explanation**

I built a TypeScript full-stack portfolio using React, Express and MongoDB Atlas.
The frontend uses reusable components and feature-specific hooks, with URL state
for project filtering and pagination. Its API layer verifies response shapes
at runtime. The Express backend separates controllers, use-case services and
repositories, which lets me test business logic without coupling it to the
database. I built server-side project search and pagination, and handled
ambiguous contact retries using an idempotency key backed by a unique MongoDB
index. Shared API contracts keep the frontend and backend aligned while runtime
validation protects both boundaries. The frontend and API are deployed on Render,
with persistent data stored in Atlas. My implementation includes automated
integration and security tests, but high-traffic load testing and comprehensive
production monitoring are future improvements.

**Practice questions**

1. Trace a project search from a URL parameter to the MongoDB query and back.
2. Explain how an old network request is prevented from overwriting a newer result.
3. Explain controller vs service vs repository, using a real file from this project.
4. What happens if MongoDB writes a contact form but the client times out?
5. Why are shared TypeScript contracts insufficient to guarantee valid JSON at runtime?
6. What distinguishes `/api/health` from `/api/health/ready`?
7. Why might offset pagination become slow when a collection grows significantly?
8. How would you isolate a failing database or simulate a failed request in a test?

### Self-review exercise

Open the source links above and trace both workflows without reading the interview
answer. Use your browser's Network panel to inspect a project search and its
pagination metadata. Inspect the contact workflow source and an existing fictional
test record, if available; do not submit real personal data merely to practise.
Explain three deliberate architectural trade-offs in your own words.

### Step 2 deliverable

This walkthrough documents the existing architecture. No application-code
changes or new dependencies are necessary for this step.
