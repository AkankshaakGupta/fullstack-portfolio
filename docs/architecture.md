# Architecture

How the frontend, API, database and shared contracts fit together.

- [Live portfolio](https://akanksha-gupta-portfolio-1.onrender.com/)
- [Deployment documentation](deployment.md)
- [Performance documentation](performance.md)
- [Security documentation](security.md)

## Architecture overview

The application is a full-stack TypeScript portfolio organized into three code areas:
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

## Source map and responsibilities

| Source                                                                            | Responsibility                                                               |
| --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| [client/src/main.tsx](../client/src/main.tsx)                                     | React root, StrictMode, theme provider, browser router                       |
| [client/src/AppRoutes.tsx](../client/src/AppRoutes.tsx)                           | Homepage, project details, fallback route, focus and error boundary          |
| [FeaturedWork.tsx](../client/src/components/FeaturedWork/FeaturedWork.tsx)        | Project controls and result presentation                                     |
| [useProjectsPage.ts](../client/src/hooks/useProjectsPage.ts)                      | Debounced search and loading paginated projects                              |
| [useAsyncResource.ts](../client/src/hooks/useAsyncResource.ts)                    | Async loading state, cancellation, retry and protection from stale responses |
| [projectsApi.ts](../client/src/services/projectsApi.ts)                           | Relative project API requests and runtime response validation                |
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

## Frontend architecture

The application root wraps its routes in a browser router and a theme provider.
The homepage is composed of separate UI sections. The detail route loads a
lightweight shell immediately, then imports its content through React.lazy and
Suspense. The route error boundary handles rendering and lazy module failures;
API failures are handled by feature-specific resource state.

State lives where it is needed:

- Theme preference is shared through context and persisted in localStorage.
- Project search, filtering, page and page size are represented by URL search
  parameters. A detail page can preserve the previous portfolio query on return.
- Asynchronous project data is handled by a dedicated hook rather than a global
  store. Loading, success and error are distinct states.

Why not Redux? The state ownership boundaries are clear and the application does
not have enough cross-feature state to justify an additional global state
management dependency.

## Workflow: browsing projects

The home page requests one page of projects at a time:

```http
GET /api/projects/page?page=1&pageSize=4&search=&technology=All
```

Bundled project data is shown immediately and replaced by the API response. If the request
fails, the bundled data stays on screen.

The API and the project list component also support search and technology filtering. Those
controls are currently hidden on the site because the portfolio is small.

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
    U->>F: Open the page or change page
    F->>H: Normalized URL query
    H-->>F: Bundled projects
    H->>A: Load page with AbortSignal
    A->>C: GET /api/projects/page
    C->>C: Validate and normalize parameters
    C->>S: listProjectsPage(query)
    S->>R: findPage(query)
    R->>D: Filter, sort, skip, limit; count matching documents
    D-->>R: Documents and total
    R-->>S: Public project items and total
    S-->>C: Items and pagination metadata
    C-->>A: HTTP 200 JSON
    A-->>H: Runtime-validated response
    H-->>F: Latest resource state
    F-->>U: Results or empty state
```

### Implementation details

1. `FeaturedWork` reads and updates URL parameters, so a page of results can be shared or restored.
2. `useProjectsPage` returns bundled projects first, then the API response. When search is
   enabled, it waits 300 ms after typing before sending a request.
3. `useAsyncResource` aborts old requests when dependencies change or a component
   unmounts. Request identity and an active flag prevent an obsolete response
   from replacing newer UI state. Retrying starts another attempt.
4. `projectsApi` serializes query parameters, rejects HTTP errors, validates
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

## Workflow: contact API

The site had a contact form until 19 December 2026, when it was replaced by email and LinkedIn
links. The API behind it is still deployed and tested.

```mermaid
sequenceDiagram
    participant A as API client
    participant C as Express controller
    participant S as Contact service
    participant R as MongoDB repository
    participant D as contact_submissions
    A->>C: POST /api/contact + optional Idempotency-Key
    C->>C: Validate key
    C->>S: create(body, key)
    S->>S: Validate body; create ID and timestamp
    S->>R: save(submission, key)
    R->>D: insertOne
    alt New write
        D-->>R: Insert acknowledged
        C-->>A: HTTP 201
    else Same key, same values
        D-->>R: Duplicate key
        R->>D: Find submission by key
        C-->>A: HTTP 200, original ID
    else Same key, different values
        D-->>R: Duplicate key
        R->>D: Find submission by key
        C-->>A: HTTP 409
    end
```

The service validates the request, generates an
application UUID and an ISO timestamp, and calls a repository interface. MongoDB
is the source of truth for persistence. A unique partial index on the
`idempotencyKey` field prevents duplicate keyed inserts under concurrent retries.
The repository compares the stored contact values before accepting a replay.

| Result                              | HTTP status              |
| ----------------------------------- | ------------------------ |
| Newly created submission            | 201                      |
| Same key and same normalized values | 200, original ID         |
| Same key and different values       | 409                      |
| Invalid input or invalid key        | 400                      |
| Rate limit exceeded                 | 429                      |
| Unexpected persistence error        | 500, safe public message |

The API permits submissions without an idempotency key; duplicate
protection based on that key applies to keyed submissions, not every possible
contact request. This is not a distributed exactly-once processing guarantee.

## Backend layering and dependency injection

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

## MongoDB and shared contracts

The application uses the native MongoDB driver with two collections:

| Collection          | Data                                                                                        | Key constraints                                                   |
| ------------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| projects            | Application ID, title, description, technologies, highlights and optional case study fields | Unique application ID                                             |
| contact_submissions | Application ID, contact fields, creation timestamp, optional idempotency key                | Unique application ID and unique partial index on idempotency key |

Database initialization applies strict schema validation, checks stored
documents and adds the required indexes. The separate production initialization
script prepares the database and seeds projects. Ordinary server startup does
not recreate or reseed the collections.

The local package `@portfolio/contracts` (source in `shared/src/index.ts`)
defines project types, pagination metadata, contact DTOs, shared field limits
and discriminated response unions. Both packages consume it through the local
dependency, so the shared package must be built before compiling consumers.
TypeScript checks compile-time compatibility; runtime guards on the frontend,
server validators and MongoDB schema rules still provide necessary runtime
checks.

## Test and deployment boundaries

| Evidence                                                              | Source                                                                                         |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Frontend navigation, loading, error recovery and project browsing     | [App.integration.test.tsx](../client/src/App.integration.test.tsx)                             |
| Backend paginated queries, validation, caching and resilience         | [projectPagination.integration.test.ts](../server/tests/projectPagination.integration.test.ts) |
| Real MongoDB seeding, constraints, persistence and concurrent retries | [database.mongo.integration.ts](../server/tests/mongo/database.mongo.integration.ts)           |

Test totals, dates and production checks are in [deployment.md](deployment.md#results). Bundle
measurements are in [performance.md](performance.md).

## Design trade-offs and next improvements

| Decision                               | Benefit                                        | Limitation or next improvement                                                                                        |
| -------------------------------------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Client-rendered SPA                    | Simple deployment and reusable UI              | Client-side route metadata is not server-rendered; social bots may not run JavaScript                                 |
| URL-based project controls             | Shareable and restorable browse state          | Validate and normalize query parameters                                                                               |
| Offset pagination                      | Simple UI and page navigation                  | Large offsets and broad regex searches can be expensive; profile real data before cursor pagination or search indexes |
| Separate repository layer              | Testability and isolation from HTTP concerns   | Additional abstraction; keep contracts small                                                                          |
| Native driver plus database validators | Explicit data access and integrity rules       | Schema evolution must be managed deliberately                                                                         |
| Shared local contracts package         | Consistent API shapes and field limits         | Build ordering and runtime validation remain necessary                                                                |
| Database-backed idempotency            | Safe reconciliation of ambiguous keyed retries | Does not prevent all repeated messages; retention and privacy policies may need expansion                             |
| Free hosted services                   | Low-cost portfolio access                      | Cold starts and resource restrictions; not proof of high-traffic capacity                                             |

The portfolio has not been load tested, and no performance gain is claimed.
