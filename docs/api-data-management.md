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
- Prevent duplicate contact persistence
  through idempotency in later steps.

## Limitations

Offset pagination can become inefficient
at large offsets.

Concurrent database changes can affect
pagination consistency.

The existing unbounded list API is retained
temporarily for backward compatibility.