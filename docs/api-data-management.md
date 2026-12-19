# Advanced API and Data Management

## Day 15 Step 1 - API Design

Source inspected:
699af1661326dce675e7d309ec926e42539f4220

## Existing Architecture

React frontend, Express REST API,
service and repository abstractions,
MongoDB persistence and shared contracts.

## Pagination Strategy

Offset-based pagination with ascending
project ID ordering.

## Proposed Endpoint

GET /api/projects/page

Existing project list and project details
endpoints remain backward-compatible.

## Query Constraints

- Default page: 1
- Default page size: 10
- Maximum page: 1000
- Maximum page size: 25
- Maximum search length: 100

## Response Contract

- items
- pagination metadata

## Data Management Requirements

- Filter before pagination.
- Validate all incoming query parameters.
- Preserve existing URL-based navigation.
- Preserve HTTP caching and error handling.
- Prevent duplicate contact persistence with
  optional request idempotency keys.

## Contact Submission Idempotency

POST /api/contact accepts an optional
`Idempotency-Key` header containing 1–128 ASCII
letters, digits, periods, underscores, tildes or
hyphens. Requests without the header remain supported.

The backend retains each key for the lifetime of
its contact record. Repeating a key with the same
normalized name, email and message returns HTTP 200
with the original submission ID. Reusing the key
with different normalized values returns HTTP 409.
Malformed keys return HTTP 400.

File persistence uses an atomic, key-derived record
path. MongoDB persistence uses a unique partial index,
so simultaneous requests and process restarts preserve
the same deduplication behavior.

The contact form reuses a key when retrying an
uncertain submission and creates a new key after the
user changes any submitted value. The key is sent only
in the request header and is not included in the public
response.

## Limitations

Offset pagination can become inefficient
at large offsets.

Concurrent database changes can affect
pagination consistency.

The existing unbounded list API is retained
temporarily for backward compatibility.
