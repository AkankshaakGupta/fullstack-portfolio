# Node.js, Express, REST APIs and MongoDB Interview Revision

Day 20 — Step 4

Source audited: `b4f99198b92f706b235aa0066e08584d511d464a` (`master`).

This guide is based on the implemented portfolio backend. It is a study and
local-practice guide, not a request to modify production data.

Related documents: [Architecture](architecture.md),
[Frontend revision](frontend-interview-guide.md),
[Deployment](deployment.md), [Project summary](project-summary.md).

## 1. Node.js vs Express

Node.js is the JavaScript runtime used to execute the compiled TypeScript
backend outside the browser. Express is the HTTP framework: it supplies the
application, router, request/response and middleware abstractions.

See [server entry point](../server/src/index.ts) and
[application factory](../server/src/app.ts).

The server startup uses Node's HTTP server with an Express application and
configures its lifecycle explicitly.

- TypeScript is compiled by the server build, then Node runs dist/index.js.
- The development script uses tsx watch for the TypeScript source.
- Async/await makes asynchronous promise-based code easier to read. Database
  I/O can be awaited without synchronously blocking execution while waiting.
- Node can serve other requests while awaiting I/O. CPU-heavy synchronous
  work can still block the event loop. Multiple awaits do not automatically
  make operations parallel; the project repository deliberately uses
  Promise.all for independent page and count queries.

The project uses Express, not a separate API gateway or a cluster of
microservices.

## 2. Startup, configuration and shutdown

Read [index.ts](../server/src/index.ts),
[appConfig.ts](../server/src/config/appConfig.ts),
[runtimeEnv.ts](../server/src/config/runtimeEnv.ts),
[databaseConfig.ts](../server/src/config/databaseConfig.ts),
[mongoClient.ts](../server/src/database/mongoClient.ts),
[databaseReadiness.ts](../server/src/database/databaseReadiness.ts),
and [gracefulShutdown.ts](../server/src/lifecycle/gracefulShutdown.ts).

```mermaid
flowchart TD
    A["Load environment"] --> B["Validate app and DB configuration"]
    B --> C["Connect MongoClient and ping"]
    C --> D["Construct collection-backed repositories"]
    D --> E["Inject dependencies into createApp"]
    E --> F["Start HTTP listener"]
    F --> G["Handle requests"]
    G -->|SIGINT or SIGTERM| H["Mark shutdown"]
    H --> I["Close listener and drain requests"]
    I --> J["Close DB client"]
```

The production server does not bind the HTTP listener until the initial
database connection succeeds. Ordinary startup does not initialize schema rules
or reseed the database. The initial database connection is reused by
repositories rather than opened for every request.

Environment behavior: development loads local .env from the working directory,
with process environment overrides; non-development mode uses the supplied
environment. Production binds to 0.0.0.0; local development binds to 127.0.0.1.

| Configuration | Role |
|---|---|
| NODE_ENV | Application mode |
| PORT | HTTP listener port; hosting can supply it |
| MONGODB_URI | Server-only connection string |
| MONGODB_DATABASE | Database selection |
| CORS_ALLOWED_ORIGINS | Approved frontend-origin configuration |
| TRUST_PROXY_HOPS | Proxy trust configuration, validated between 0 and 5 |

Never disclose real credentials in documentation or an interview.

The current code sets a maximum pool size of 10 for the MongoClient, a
5-second server selection timeout, and additional database connection/wait
queue/socket timeouts. These settings help bound some failure modes; they
are not guarantees of total API response time or capacity.

Shutdown marks the application as shutting down, rejects new application
operations, closes the HTTP listener/idle connections, then closes MongoDB.
A 15-second shutdown deadline exists for outstanding shutdown work.

## 3. Express middleware and layering

Read [app.ts](../server/src/app.ts),
[projectRoutes.ts](../server/src/routes/projectRoutes.ts),
[projectController.ts](../server/src/controllers/projectController.ts),
[projectService.ts](../server/src/services/projectService.ts),
and [projectRepository.ts](../server/src/repositories/projectRepository.ts).

```mermaid
flowchart TD
    A["HTTP request"] --> B["Security headers, request context, logging"]
    B --> C["CORS and shutdown check"]
    C --> D["Endpoint rate limiter and JSON parser"]
    D --> E["Router"]
    E --> F["Controller"]
    F --> G["Service"]
    G --> H["Repository"]
    H --> I["MongoDB"]
    F -->|Unexpected failure| J["Central error middleware"]
```

| Layer | Responsibility |
|---|---|
| Middleware | Cross-cutting HTTP concerns, request context, security and parsing |
| Router | Map methods and paths to handlers |
| Controller | Translate HTTP inputs and domain results to statuses/responses |
| Service | Apply use-case rules and coordinate persistence |
| Repository | Perform storage-specific reads/writes |
| Mapper | Convert persistence documents to application models |

The application factory accepts repository implementations, configuration and
readiness behavior. Tests can supply in-memory or controlled persistence
implementations. Production injects MongoDB-backed repositories in index.ts.
The application factory's file-based contact and in-memory project defaults are
not evidence that deployed storage uses JSON files.

Central [error middleware](../server/src/middleware/errorHandler.ts) maps known
failures to safe public responses and logs request context rather than returning
internal stack traces. The JSON parser has a 16 KB body limit.

## 4. REST API design and HTTP semantics

| Method | Endpoint | Actual use |
|---|---|---|
| GET | /api/health | Process/API liveness |
| GET | /api/health/ready | Database readiness and shutdown state |
| GET | /api/projects | Existing complete project list |
| GET | /api/projects/page | Filtered and paginated list |
| GET | /api/projects/:id | Project detail |
| POST | /api/contact | Create a contact submission |

A GET request for a resource or result list should not change application
data. POST creates a contact resource in this project. The portfolio has no
public update/delete API, no public contact list, and no actual login or
user-management workflow; do not describe it as full CRUD or authenticated
user management.

| Status | Example from this project |
|---|---|
| 200 | Successful project response, healthy endpoint or keyed contact replay |
| 201 | New contact submission |
| 304 | Conditional project GET whose representation has not changed |
| 400 | Invalid project ID/query, contact values, malformed JSON or invalid key |
| 404 | Valid project ID that does not exist |
| 409 | Same idempotency key used with different contact values |
| 413 | Oversized JSON request |
| 415 | Unsupported encoding/charset handled by error middleware |
| 429 | Rate limit exceeded |
| 500 | Internal application or persistence failure |
| 503 | Not ready or shutting down |

The /page route is registered before /:id so the literal segment "page"
does not get interpreted as a project ID. The successful project responses
set private caching for 60 seconds with revalidation; error responses start
with no-store. ETag behavior is exercised in project API integration tests.

## 5. Pagination and filtering

Read [projectQueryValidator.ts](../server/src/validators/projectQueryValidator.ts),
[mongoProjectRepository.ts](../server/src/repositories/mongoProjectRepository.ts),
[projectService.ts](../server/src/services/projectService.ts), and
[shared contracts](../shared/src/index.ts).

Example:

```http
GET /api/projects/page?page=1&pageSize=10&technology=React&search=configuration
```

The validator accepts only supported fields, checks positive safe integer page
values and normalises the technology filter. Current shared limits are:

| Parameter | Default | Limit |
|---|---|---|
| page | 1 | 1000 |
| pageSize | 10 | 25 |
| search | Empty string | 100 characters |
| technology | All | All, Angular, React |

Repository strategy:

1. Build a database filter from the validated query.
2. Match technology and literal case-insensitive search on title, description
   or technologies. Escape regex metacharacters rather than allowing a user
   to supply arbitrary regex syntax.
3. Sort by application ID to make paging deterministic.
4. Calculate offset as (page - 1) * pageSize.
5. Query the page with skip and limit, concurrently count matching documents.
6. Map database documents into public project fields; the service calculates
   pagination metadata and navigation flags.

```typescript
// Conceptual example of the repository's paging strategy.
const offset = (page - 1) * pageSize;
const [items, total] = await Promise.all([
  collection.find(filter).sort({ id: 1 }).skip(offset).limit(pageSize).toArray(),
  collection.countDocuments(filter),
]);
```

The example omits the real mapping and validation code. At large offsets,
skip can become expensive; broad case-insensitive regex and count operations
may also require substantial work. A large-data design might use cursor/keyset
pagination, measured query plans, appropriate indexes or a dedicated search
solution. The portfolio uses three seed projects; do not claim measured
large-scale performance or snapshot consistency across the separate queries.

## 6. MongoDB: native driver, documents and mapping

The backend depends on the native mongodb driver
([server package configuration](../server/package.json)), not Mongoose.

Read [collections.ts](../server/src/database/collections.ts),
[schemas.ts](../server/src/database/schemas.ts),
[projectMapper.ts](../server/src/database/mappers/projectMapper.ts), and
[contactMapper.ts](../server/src/database/mappers/contactMapper.ts).

| Collection | Purpose | Data model |
|---|---|---|
| projects | Portfolio projects | Application numeric ID, title, description, technology and highlight arrays |
| contact_submissions | Contact enquiries | UUID string ID, name, email, message, BSON Date, optional idempotency key |

The service creates an ISO timestamp; the contact mapper converts it into
a Date before MongoDB persistence. For project responses, projectMapper
returns only public model fields, excluding MongoDB's internal _id value.

MongoDB schema validation, unique indexes and application runtime validation
are complementary. The validators currently require specific fields and BSON
types; the application checks additional business-level field lengths, email
format and supported input fields. A TypeScript interface does not enforce
database integrity or validate incoming JSON at runtime.

## 7. MongoDB Atlas configuration and database initialization

Read [ensureDatabase.ts](../server/src/database/ensureDatabase.ts),
[seedProjects.ts](../server/src/database/seedProjects.ts),
[prepareDatabase.ts](../server/src/database/prepareDatabase.ts),
[initializeProductionDatabase.ts](../server/src/database/initializeProductionDatabase.ts),
and [productionDatabaseConfig.ts](../server/src/config/productionDatabaseConfig.ts).

The separately executed initialization code:

- Checks existing documents and duplicate application IDs before applying
  validation or uniqueness rules.
- Applies collection validators with strict validation and error action.
- Creates unique indexes on projects.id and contact_submissions.id.
- Creates a unique partial index on contact_submissions.idempotencyKey,
  applying it to string-keyed documents.
- Seeds using updateOne with a stable ID and upsert, so repeated seeds update
  matching records instead of creating duplicates. This is not a transactional
  migration and does not delete projects that were removed from the seed data.

Local preparation is guarded to the configured local portfolio database at
127.0.0.1:27018. Production initialization requires production mode, explicit
database confirmation, separate initialization environment variables, the
expected database name, and matching Atlas SRV hostname. Production runtime
credentials should not be reused as broad administrative credentials.

**Do not run db:init:production as a revision exercise.** It modifies production
collection rules, indexes and project data. Do not copy production URI or
credentials into the local examples or source control.

## 8. Validation, idempotency and contact persistence

Read [contactValidator.ts](../server/src/validators/contactValidator.ts),
[contactController.ts](../server/src/controllers/contactController.ts),
[contactService.ts](../server/src/services/contactService.ts),
[mongoContactRepository.ts](../server/src/repositories/mongoContactRepository.ts)
and [contactIdempotency.ts](../server/src/utils/contactIdempotency.ts).

Client validation improves user experience; server validation is authoritative.
The backend accepts only name, email and message fields, checks types, trims
strings and applies the shared length limits. The email regex checks a basic
format, not whether the address exists.

The controller accepts an optional Idempotency-Key, validates its syntax
and length, and delegates the request to a service. The service creates a UUID
and timestamp and passes the submission to the repository. MongoDB's unique
partial index arbitrates competing writes rather than relying on a vulnerable
read-before-insert check.

```mermaid
flowchart TD
    A["POST with idempotency key"] --> B["Validate input and key"]
    B --> C["Attempt database insert"]
    C -->|Acknowledged| D["201 Created"]
    C -->|Duplicate key| E["Look up key"]
    E -->|Same values| F["200; original submission ID"]
    E -->|Different values| G["409 Conflict"]
    C -->|Other failure| H["Safe error response"]
```

Example: a customer submits a contact inquiry, MongoDB stores it, but the
browser times out before receiving the response. Retrying with the same key and
the same normalised values returns the existing submission ID. Reusing it
with different values produces a conflict.

The key does not prove the caller's identity, and it is optional in this
API. The application has no general exactly-once processing guarantee,
authentication system, or distributed idempotency expiry policy.

## 9. Health, readiness, failure and observability

Read [healthRoutes.ts](../server/src/routes/healthRoutes.ts),
[databaseReadiness.ts](../server/src/database/databaseReadiness.ts),
[app.ts](../server/src/app.ts), and
[resilienceConfig.ts](../server/src/config/resilienceConfig.ts).

- Liveness: /api/health returns the API running status; it does not ping MongoDB.
- Readiness: /api/health/ready uses a database ping and returns 503 when
  unready or shutting down, 200 when ready.
- Concurrent readiness calls share one pending ping. Each caller races it
  against a 2-second readiness timeout. This does not cancel the underlying
  ping; driver timeouts also matter.
- Application shutdown avoids starting new database operations and attempts
  to close resources within the configured deadline.
- Request IDs and safe structured error information support debugging;
  the repository does not establish full production monitoring, alerting or
  distributed tracing.

CORS is a browser access-control mechanism, not authentication or a barrier to
all non-browser clients. Body limits and endpoint-specific rate limiting help
reduce misuse: configured limits are 100 project GET/HEAD requests per minute
and 5 contact POST requests per 15 minutes using the configured limiter.
These are local process limits in the current setup, not proven distributed
limits across several instances. More security revision belongs to Step 5.

## 10. Local practical commands

Run these only against your local development service and local MongoDB.
Inspect server/.env against [.env.example](../server/.env.example); use the
local MongoDB URI and no production credentials. If your server is already
running and local seed data exists, do not reinitialize it.

Terminal 1:

```powershell
npm.cmd run db:start
```

Terminal 2:

```powershell
npm.cmd --prefix server run dev
```

Terminal 3 — read-only API requests:

```powershell
$api = "http://127.0.0.1:4000"
Invoke-RestMethod "$api/api/health"
Invoke-RestMethod "$api/api/health/ready"
Invoke-RestMethod "$api/api/projects"
Invoke-RestMethod "$api/api/projects/2"
Invoke-RestMethod "$api/api/projects/page?page=1&pageSize=10&technology=React&search=configuration"
```

Expected on initialized local sample data: the API reports running and the
ready endpoint reports ready. The filter returns Runtime Configuration
Manager (seed ID 2) with pagination metadata. This is an expected example
from the source seed data, not a new observed live response.

Inspect a successful result and its status. Try an invalid page size (26)
and an absent project ID on the local API to see 400 and 404 respectively.

For local read-only MongoDB practice:

```powershell
npm.cmd run db:shell
```

```javascript
use portfolio_db
db.projects.find({ technologies: "React" }, { _id: 0, id: 1, title: 1 })
db.projects.getIndexes()
db.contact_submissions.getIndexes()
```

Review the index definitions instead of displaying genuine contact submissions.
Do not bypass access control, export private data or point local shell/test
commands at production.

Optional **local-only** contact retry exercise: the following creates one
fictional test record if the application's local database is correctly configured.
It is not read-only; skip it if you only want to review existing tests. Use a
single unique key for both submissions, never real names/emails.

```powershell
$api = "http://127.0.0.1:4000"
$key = [guid]::NewGuid().ToString()
$headers = @{ "Idempotency-Key" = $key }
$body = @{
    name = "Local Test"
    email = "local-test@example.com"
    message = "Local idempotency practice message."
} | ConvertTo-Json -Compress

$first = Invoke-RestMethod "$api/api/contact" -Method Post -Headers $headers -ContentType "application/json" -Body $body
$second = Invoke-RestMethod "$api/api/contact" -Method Post -Headers $headers -ContentType "application/json" -Body $body
$first.submissionId -eq $second.submissionId
```

Expected: first POST creates a submission (201), second replays the existing
one (200), and the ID comparison is True. No new contact test was executed
by the documentation agent.

## 11. Backend test evidence

| Test source | Scope |
|---|---|
| [projectPagination.integration.test.ts](../server/tests/projectPagination.integration.test.ts) | Query validation, filtering, pagination, caching, resilience |
| [database.mongo.integration.ts](../server/tests/mongo/database.mongo.integration.ts) | Real local MongoDB seeding, API reads, constraints, contact persistence, concurrent retries |
| [security.integration.test.ts](../server/tests/security.integration.test.ts) | Combined security protections, input limits, error handling, shutdown |

The MongoDB suite uses a local test URI and uniquely named guarded test
databases; it does not target the production portfolio data.

Use the root scripts `npm.cmd run test:mongo` and
`npm.cmd run check:release` only in an appropriately configured local
environment. The tests were inspected, not rerun for this documentation step.

## 12. Interview practice

1. **Node.js vs Express?** Node is the runtime. Express is a web framework
   running on Node that handles routing, middleware and HTTP abstractions.
2. **Why separate app.ts and index.ts?** App factory describes and composes HTTP
   behavior. Startup configures production dependencies and listener lifecycle,
   enabling isolated app tests without starting the production process.
3. **Controller vs service vs repository?** HTTP translation, use-case
   coordination, and storage-specific operations, respectively.
4. **Why is /page registered before /:id?** Avoid treating the literal page
   segment as an ID route.
5. **Why validate HTTP query parameters?** They are untrusted runtime values;
   limit size, supported filters and numeric ranges before building DB queries.
6. **Offset vs cursor pagination?** Offset allows page numbers and simple
   navigation; large offsets can require more work. Cursor approaches can
   use ordered indexed keys but require a different navigation model.
7. **Why unique indexes on application IDs?** Database-enforced uniqueness
   protects correctness even when concurrent transactions/requests race.
8. **Why does this backend not use Mongoose?** The native driver gives direct
   collection and index operations; mapping, validators and repository contracts
   supply the abstractions the project needs. Mongoose would offer ODM features
   but add another layer.
9. **How does contact idempotency work under concurrency?** The unique partial
   index rejects duplicate keyed inserts. The repository reads the existing
   key, compares values and replays the ID or reports conflict.
10. **Does a client timeout prove the contact form failed?** No. A persisted
    write may exist even when the response is not received.
11. **How does database readiness differ from health?** Health shows the HTTP
    API is responding; readiness also checks the DB and shutdown state.
12. **Why reuse MongoClient instead of connecting per request?** Reuse pooled
    connections and avoid repeated setup; close the client during shutdown.
13. **Why are schema validation and API validation both useful?** They protect
    different boundaries: request/business rules vs persistent data shape.
14. **What are current limitations?** Small seed dataset, offset and broad
    search limitations, free-host cold starts, no comprehensive load or
    security assessment, no distributed limiter, no authenticated management UI,
    and incomplete production monitoring.
15. **Is this full CRUD?** No. Project reads and contact creation are public
    implemented operations. Update/delete or administrative routes are not
    implemented in this portfolio.

## 13. Self-review checklist

- Trace startup and dependency injection in the actual entry-point code.
- Identify one route, controller, service and repository for each workflow.
- Explain all implemented REST endpoints and status semantics.
- Explain page offset, filter validation, deterministic ordering and counting.
- Explain the two collections, data mapping, unique indexes and validators.
- Explain ambiguous retries and the difference between 201, 200 and 409.
- Run the safe read-only local API queries, or trace the corresponding tests.
- Contrast process health, database readiness and graceful shutdown.
- Practise the interview questions aloud without memorizing the answers.

No application logic, production database settings, credentials or dependencies
were changed for this revision guide.
