
# Portfolio Security Architecture

## Scope

React and TypeScript frontend, Express REST API,
MongoDB database and shared TypeScript contracts.

## Protected Assets

- Contact submission information
- Database connection configuration
- Portfolio project data
- Application availability
- Source code and dependency integrity

## Trust Boundaries

1. Public browser to Express API
2. Express application to MongoDB
3. Application configuration to runtime environment

All incoming HTTP request data is treated as untrusted.

## Existing Controls

- Frontend and backend input validation
- Request body size restrictions
- Explicit repository queries
- Document mapping
- MongoDB schema validation
- Unique application identifiers
- Environment file Git exclusions
- Localhost-only development database
- Isolated database integration tests

## Planned Security Improvements

- Environment configuration hardening
- HTTP security headers
- Cross-origin request policy
- API rate limiting
- Centralized error handling
- Sanitized application logging
- Request and database timeout handling
- Security regression tests

## Current Limitations

The local MongoDB instance does not use authentication.
It is intended only for fictional development data.

Production deployment requires authenticated database
access, appropriate permissions, HTTPS and protected
environment configuration.

Contact requests support optional server-side
idempotency keys. Keys are retained with submissions;
identical normalized payloads replay the original
success, while conflicting reuse returns HTTP 409.

## Security Verification

Security controls must be supported by actual source
review, automated tests and deployment verification.



## Runtime Configuration Security

Application configuration is loaded explicitly
before database and HTTP server initialization.

Configuration precedence:

1. Process environment variables
2. Local development environment file
3. Safe defaults for optional application settings

Local environment files are not automatically loaded
in test or production mode.

Required database settings and application port
configuration are validated before startup.

Configuration objects can be injected into the
Express application factory for isolated testing.

Private database credentials must not be exposed
through Vite environment variables, public API
responses, source control, or application logs.

Production credentials must be supplied through
protected deployment configuration or an appropriate
secret management system.



## HTTP Security Headers

The Express backend uses Helmet middleware to
configure HTTP security response headers.

The middleware is registered before request parsing
and route handling.

Implemented protections include:

- Content Security Policy
- Framing restrictions
- MIME type sniffing prevention
- Referrer information restrictions
- Cross-origin resource policy
- Removal of the X-Powered-By header

HSTS and CSP HTTPS upgrade directives are enabled
in production configuration and disabled in local
development and test modes.

Production deployment requires HTTPS infrastructure.

Helmet protects responses served by Express.
The separately hosted React application requires
its own document security header configuration.

Automated tests verify security header presence,
environment-specific behavior and error responses.



## Cross-Origin Resource Sharing

The Express API uses an environment-configured
allowlist of exact HTTP(S) origins.

The allowlist is configured using
CORS_ALLOWED_ORIGINS.

Development defaults permit localhost frontend
origins on port 5173.

Test and production configurations default to an
empty allowlist. Configured production origins
must use HTTPS.

The API permits GET, HEAD and POST through its
cross-origin policy. The `Idempotency-Key` header
is explicitly allowed for contact submissions.

Credentialed CORS access is not enabled.

The middleware handles permitted preflight requests
before JSON parsing and includes Vary: Origin.

CORS controls browser access to cross-origin
responses. It is not authentication, authorization
or protection against all unwanted requests.

The React development application continues using
the existing Vite proxy and relative API URLs.

Automated tests verify origin allowlisting,
preflight responses and error-response headers.


## API Rate Limiting

The Express API uses express-rate-limit to
restrict excessive requests.

Initial request policies:

- Project reads: 100 requests per minute.
- Contact submissions: 5 requests per 15 minutes.

These policies use IP-based client identification
and separate counters for each endpoint group.

Rate limiters are registered before JSON parsing
and database operations.

Requests exceeding their quota receive HTTP 429
with a safe application error response.

Permitted CORS preflight requests do not consume
the endpoint quotas.

The frontend recognizes RATE_LIMITED contact
responses and does not automatically retry them.

The current implementation uses an in-memory
rate-limit store.

Production deployment requires a review of trusted
proxy configuration, traffic-based quotas and
distributed rate-limit storage where applicable.


## Secure Input Validation

Incoming HTTP request data is treated as untrusted.

Contact requests permit only the following fields:

- name
- email
- message

Unexpected fields and incorrect field types are
rejected before persistence.

Field lengths and validation rules are shared through
the TypeScript contracts package.

Project identifiers must contain decimal digits and
represent positive safe integers.

MongoDB repositories construct explicit queries using
validated application values.

Contact identifiers and timestamps are generated by
the server rather than accepted from clients.

Document mappers explicitly select persistence fields.

Database schema validation and unique indexes provide
additional integrity enforcement.

Automated regression tests verify that invalid requests
do not execute repository operations.

Free-form user text is preserved and must be rendered
as text rather than interpreted as executable HTML.


## Centralized Error Handling and Secure Logging

The Express application generates a unique request
identifier for each incoming HTTP request.

The identifier is returned in the X-Request-Id
response header and included in structured logs.

Unexpected controller exceptions are forwarded to
centralized error-handling middleware.

Public responses contain controlled application
messages rather than raw infrastructure errors.

Structured logs include selected metadata such as:

- Timestamp and severity
- Request identifier
- Endpoint category
- HTTP method and response status
- Request duration
- Controlled application error code

Application logs exclude raw request bodies,
contact information, database credentials,
authorization headers and unfiltered exceptions.

Automated tests verify error-response compatibility,
request correlation and sensitive-data exclusion.

Centralized log aggregation, retention policies,
distributed tracing and production alerting remain
future operational improvements.



## Application Resilience

The backend distinguishes process liveness from
dependency readiness.

Endpoints:

- GET /api/health: Application liveness.
- GET /api/health/ready: Database-aware readiness.

The readiness endpoint returns HTTP 503 when
MongoDB is unavailable or shutdown has started.

Concurrent readiness checks share an ongoing
database operation.

HTTP request reception and MongoDB connection
operations have explicitly configured timeouts.

Readiness response deadlines do not automatically
cancel ongoing database operations.

Graceful shutdown stops accepting new HTTP
connections before closing MongoDB resources.

A maximum shutdown grace period prevents
indefinite application shutdown.

Database-dependent API failures retain controlled
public error responses.

Automatic background contact POST retries are not
implemented because a timeout does not prove that
persistence failed. A user-initiated retry reuses its
idempotency key to avoid duplicate persistence.

Production timeout tuning, circuit breakers,
infrastructure-level traffic controls and
distributed monitoring remain future improvements.



## Security Regression Testing

Security controls are verified through isolated
unit tests and Express API integration tests.

Test coverage includes:

- Runtime configuration validation
- HTTP security headers
- CORS origin allowlisting
- API rate limiting
- Strict request validation
- Safe error handling and structured logging
- Request correlation
- Database readiness and timeout behavior
- Graceful shutdown lifecycle
- Interaction between security middleware

Graceful shutdown tests inject process operations
to avoid terminating the test runner.

Fake timers are used for deterministic deadline
verification.

Repository mocks prevent security regression tests
from modifying development database records.

### Quality Commands

Targeted backend security verification:

    npm run test:security

Ordinary frontend and backend checks:

    npm run check:all

Coverage reporting:

    npm run coverage:all

Complete release quality checks:

    npm run check:release

The release quality command requires MongoDB.

Dependency audits must also be reviewed separately.

Automated tests verify specified security behavior.
They do not constitute a comprehensive penetration
test or security certification.


## Security and Application Resilience

The application implements layered backend security
and controlled request processing.

### Security Features

- Validated runtime environment configuration
- Backend-only database credentials
- Helmet HTTP security headers
- Environment-based CORS origin allowlisting
- Endpoint-specific API rate limiting
- Strict request field and type validation
- Explicit MongoDB query and document mapping
- Centralized error handling
- Request correlation IDs
- Structured logging with restricted metadata
- Database-aware readiness checks
- Configured HTTP and database timeouts
- Bounded graceful shutdown

### Rate Limits

| Endpoint group | Initial limit |
|----------------|---------------|
| Project reads  | 100 per minute |
| Contact POSTs  | 5 per 15 minutes |

Rate limits currently use an in-memory store.

### Health Endpoints

- GET /api/health
  Application liveness.

- GET /api/health/ready
  Database readiness and shutdown state.

### Quality Verification

    npm run test:security
    npm run check:all
    npm run coverage:all
    npm run check:release

The release quality command requires MongoDB.

### Security Documentation

See docs/security.md for the threat model,
implemented controls and current limitations.

### Deployment Status

The project is a full-stack development application.

Public deployment requires additional infrastructure
security, HTTPS, authenticated database access,
frontend security headers and operational verification.