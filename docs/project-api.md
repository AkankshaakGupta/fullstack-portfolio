# Project REST API

## Overview

The project API supports project listing, project details, server-side pagination, technology filtering and case-insensitive search.

## Endpoints

| Method | Endpoint             | Description                                  |
| ------ | -------------------- | -------------------------------------------- |
| GET    | `/api/projects`      | Retrieve the complete project collection     |
| GET    | `/api/projects/:id`  | Retrieve an individual project               |
| GET    | `/api/projects/page` | Retrieve a filtered and paginated collection |

## Pagination Parameters

| Parameter  | Default      | Accepted values                |
| ---------- | ------------ | ------------------------------ |
| page       | 1            | Positive integer, maximum 1000 |
| pageSize   | 10           | Positive integer, maximum 25   |
| search     | Empty string | Maximum 100 characters         |
| technology | All          | All, Angular, React            |

The shared TypeScript contracts define the authoritative parameter limits.

## Example Request

`GET /api/projects/page?page=1&pageSize=10&technology=React&search=configuration`

## Response Contract

Successful paginated responses include:

- items: Array of public project objects.
- pagination.page: Requested page.
- pagination.pageSize: Requested page size.
- pagination.total: Total matching records.
- pagination.totalPages: Number of available pages.
- pagination.hasNextPage: Whether a subsequent page exists.
- pagination.hasPreviousPage: Whether earlier results are available.

Empty and out-of-range collection queries return HTTP 200.

## Error Handling

- 400: Invalid query parameters or project ID.
- 404: Individual project not found.
- 429: Project request rate limit exceeded.
- 500: Unexpected server or repository failure.
- 503: Application temporarily unavailable.

Invalid pagination requests return structured field-level validation errors.

## Caching

Successful project responses use:

`Cache-Control: private, max-age=60, must-revalidate`

ETag-based conditional requests may return HTTP 304 when the response representation is unchanged.

Failure responses use `Cache-Control: no-store`.

## Architecture

Request → Router → Controller → Query Validator → Service → Repository → MongoDB

The repository handles filtering, sorting, pagination and counting. The service calculates pagination metadata. The frontend and backend share the same TypeScript contracts.

The React frontend keeps the page in the URL, cancels outdated requests and validates responses at runtime. Its search and technology controls are currently hidden, so the site requests pages without filters.

## Testing

The pagination feature includes validator tests, repository tests, service tests, HTTP integration tests, MongoDB integration tests and frontend regression tests.

## Limitations

- Offset pagination may become expensive for large datasets.
- Case-insensitive substring searches may require collection scanning.
- Separate counting and retrieval operations can observe different data during concurrent writes.
- Browser HTTP caching does not guarantee application-level request deduplication.
- The unpaginated `/api/projects` endpoint is still available, but the site does not call it.
