# Security

How the portfolio protects its API and data, how those protections are tested, and what
is not covered.

## What is protected

- Contact submissions (name, email and message)
- Database credentials
- Project data and API availability

All incoming HTTP data is treated as untrusted. The browser talks only to the Express API,
and only the API connects to MongoDB.

## API protections

### Request limits

| Endpoint group      | Limit per client IP |
| ------------------- | ------------------- |
| Project reads       | 100 per minute      |
| Contact submissions | 5 per 15 minutes    |

Requests over the limit receive a 429 response. JSON bodies are limited to 16 KB. Limits are
checked before a body is parsed or the database is used.

### Input validation

- Contact requests accept only `name`, `email` and `message`. Unknown fields and wrong types
  are rejected before anything is stored.
- Field lengths come from the shared TypeScript contracts.
- Project IDs must be positive safe integers, and project queries accept only known parameters.
- Search text is escaped, so it is matched literally rather than as a regular expression.
- The server generates submission IDs and timestamps; clients cannot supply them.
- MongoDB applies its own schema validation and unique indexes.

### Repeated contact requests

The contact API accepts an optional `Idempotency-Key`. Repeating a request with the same key
and values returns the original submission ID. Using that key with different values returns 409.
Requests without a key are not checked for duplicates.

### Security headers

Helmet sets the API's headers: Content Security Policy, `X-Frame-Options: DENY`, `nosniff`,
`Referrer-Policy: no-referrer` and a same-origin resource policy. `X-Powered-By` is removed.
HSTS and HTTPS upgrades are enabled only in production.

The React site is hosted separately, and its headers are set in the Render dashboard. The
headers seen on the live site are listed in [deployment.md](deployment.md#live-spot-checks).

### Cross-origin requests

`CORS_ALLOWED_ORIGINS` is an exact allowlist, and production entries must use HTTPS. Only GET,
HEAD and POST are allowed, without credentials. CORS limits what other sites can read from a
browser; it is not authentication.

### Errors and logs

- Each request gets a server-generated ID, returned as `X-Request-Id` and written to the logs.
- Clients receive fixed error messages, not raw database or server errors.
- Request logs hold the time, level, request ID, method, endpoint group, status, duration and
  error code. They do not include request bodies, contact details or credentials.

### Availability

- `/api/health` reports that the process is running. `/api/health/ready` also pings MongoDB and
  returns 503 if the ping fails or the server is shutting down.
- HTTP requests and database connections have timeouts.
- On shutdown, the server stops taking new connections, finishes open requests, then closes
  MongoDB. It is forced to exit after 15 seconds.

## Secrets and configuration

- Production secrets are set in the Render dashboard. `.env` files are ignored by Git.
- `.env` files are loaded only in development. Process environment variables take priority.
- Application and database settings are validated before the server starts.

## Tests

`npm run test:security` runs nine backend test files covering configuration, headers, CORS, rate
limits, input validation, error handling and logging, readiness, shutdown, and how these work
together. On 25 December 2026 all 111 tests passed. They use mocked storage, so they never touch
a real database.

These tests check specific behavior. They are not a penetration test or a security certification.

## Known limits

- Rate limits are held in memory, so they reset on restart and are not shared between instances.
- The site no longer has a contact form (removed on 19 December 2026), but the contact API is
  still available.
- Stored contact submissions have no automatic deletion.
- The local development database has no authentication. Use fictional data only.
- There is no production alerting, central log storage or independent security assessment.
