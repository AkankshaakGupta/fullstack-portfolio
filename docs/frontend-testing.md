
# Frontend Testing Strategy

## Objective

Verify observable React application behavior,
including successful workflows, validation failures,
asynchronous operations and error recovery.

## Testing Stack

- Vitest - vitest@4.1.12
- React Testing Library - library/react@16.3.3
- User Event - event@14.6.14
- jest-dom - dom@6.9.1
- jsdom - jsdom@27.4.0
- V8 coverage - v8@4.1.12

## Testing Principles

- Prefer observable behavior over implementation details.
- Use accessible roles and labels when querying elements.
- Follow Arrange, Act and Assert.
- Keep tests independent and deterministic.
- Mock external API dependencies where appropriate.
- Avoid unnecessary component mocking.
- Verify success, failure and boundary conditions.

## Baseline

Day 13 statements: 55.86
Day 13 branches: 64.36
Day 13 functions: 41.22
Day 13 lines: 56.41

Passing tests: 155
Failed tests: 0
Skipped tests: 0

## Historical Testing Debt

- App.integration.test.tsx: 9 deferred tests.
- RouteErrorBoundary.test.tsx: 4 deferred tests.

Confirm the current status before restoring these tests.

## High-Priority Test Areas

- Contact submission and API failure handling.
- Project listing and detail states.
- Custom asynchronous hooks.
- Routing and navigation.
- Error Boundary recovery.
- Accessible form interactions.

## Proposed Coverage Goals

- Statements: 80%
- Branches: 75%
- Functions: 80%
- Lines: 80%

These are learning goals, not mandatory thresholds.

## Quality Commands

    npm run build:shared
    npm --prefix client test
    npm --prefix client run test:coverage
    npm --prefix client run check

## Limitations

DOM-based tests do not replace real-browser testing,
manual accessibility verification or end-to-end tests.



## Reusable Test Infrastructure

The frontend uses reusable test utilities to reduce
duplicated component and integration test setup.

### Shared Utilities

- renderWithProviders: Configurable router and
  optional Context provider integration.

- Project fixtures: Fresh typed project objects
  with support for field overrides.

- Contact fixtures: Success, validation failure,
  server failure and rate-limit response data.

- Fetch mocks: Controlled HTTP responses and
  network failure simulation.

- Deferred promises: Deterministic control of
  asynchronous loading and completion states.

### Test Isolation

Rendered components are cleaned up after tests.

Global mocks and spies are restored appropriately.

Mutable fixtures and mock functions are created
independently for each test.

Frontend tests do not depend on a running Express
server or MongoDB instance.

Test infrastructure is excluded from production
source coverage calculations.

### Limitations

Mocked Fetch responses do not verify real network
transport, browser CORS enforcement, backend
implementation or actual request cancellation.

Dedicated API, database and browser integration
tests are required for those behaviors.


## Custom Hook Testing

The useAsyncResource hook is tested independently
using React Testing Library and Vitest.

The tests verify:

- Initial loading state
- Successful resource loading
- Successful empty responses
- Failed resource loading
- Explicit retry and recovery
- Stable loader identity
- Request cancellation on unmount
- Cancellation when the loader changes
- Protection against obsolete successful responses
- Protection against obsolete rejected responses

Deferred promises provide deterministic control
over asynchronous completion.

Tests use act and waitFor to coordinate React
state updates and asynchronous assertions.

Loader dependencies are mocked directly, so
these tests do not require a running backend.

Cancellation tests verify AbortSignal behavior.
They do not establish that remote operations
have stopped or database writes were cancelled.

Strict Mode compatibility should also be verified.

npm.cmd --prefix client run test:coverage

## Routing and Navigation Testing

FeaturedWork stores technology and search filters
in URL search parameters.

Integration tests verify:

- Initial URL filter restoration
- Unsupported technology fallback
- Preservation of unrelated query parameters
- Search clearing and filter reset
- Empty search results
- Push versus replace navigation history
- Search focus restoration

RouteFocus tests verify:

- No forced focus on initial rendering
- Main content focus after pathname changes
- Focus preservation during query-only navigation

Tests use MemoryRouter and the reusable render
utility without requiring backend connectivity.

Existing projectFilters unit tests are retained.

## Application Routing Integration

The route definitions are separated from application
bootstrap in AppRoutes.tsx.

Production uses BrowserRouter while integration
tests use MemoryRouter with the same route component.

Integration tests render real application components,
hooks, context providers and API services.

The external Fetch dependency is mocked.

Test scenarios include:

- Homepage loading and successful project retrieval.
- Empty project collections.
- Homepage error recovery.
- Direct project detail navigation.
- Invalid and missing project responses.
- Temporary project detail failure and retry.
- Filter preservation during return navigation.
- Unknown route fallback and recovery.

The simulated browser environment provides a
controlled matchMedia implementation for ThemeProvider.

These tests do not replace real-browser end-to-end
testing or hosting-level SPA fallback verification.

## Route Error Boundary

The application uses a route-level React Error
Boundary to isolate unexpected rendering exceptions.

The fallback provides:

- Controlled error messages.
- Accessible error feedback.
- Focus management.
- Manual retry.
- Navigation back to the portfolio.

The boundary resets when the pathname changes
and preserves its instance during query-only changes.

Expected API failures remain handled by the
existing hooks and form state management.

Four core regression cases cover normal rendering,
fallback behavior, retry recovery and navigation.

Persistent failure behavior is an optional
additional test.

Actual test results: Day 13 Step 7 verification
Tests passed: 195
Tests failed: 0
Statements: 79.95
Branches: 79.71
Functions: 73.9
Lines: 80.81


## Accessibility Regression Testing

Accessibility tests verify:

- Native button keyboard activation.
- Disabled controls excluded from keyboard navigation.
- Combined field descriptions and validation errors.
- Semantic loading and error feedback.
- Mobile navigation disclosure state.
- Escape handling and focus restoration.
- Theme selection and preference persistence.
- Skip-navigation link and main landmark association.

Existing Input, Textarea, ContactForm, FeaturedWork,
RouteFocus and Error Boundary coverage is retained.

Manual browser checks cover responsive navigation,
keyboard focus visibility, zoom, contrast and
reduced-motion behavior.

DOM-based accessibility tests do not establish
complete WCAG conformance or screen-reader support.

Actual results: Pending local verification.

## Test Infrastructure Consolidation

Day 13 Step 9 focuses on maintainability and
meaningful production source coverage.

The API JSON response helper uses a shared
implementation with backward-compatible re-exports.

A reusable matchMedia mock supports controlled
system theme changes and subscription testing.

Additional theme regression cases cover:

- System theme updates.
- Media-query subscription cleanup.
- Explicit theme preference overrides.
- Invalid persisted preferences.
- Unavailable browser storage.

Unused components and utilities were reviewed
without removing learning exercises merely
to improve coverage statistics.

Coverage inclusion rules remain unchanged.

Actual test counts and coverage:
Pending local results.

## Day 16 Coverage and Regression Results

Coverage was collected with the full frontend suite:

- 30 test files, 333 tests passed.
- Statements: 86.13% (466/541).
- Branches: 86.28% (365/423).
- Functions: 85.96% (147/171).
- Lines: 86.54% (463/535).

Focused regression work covers reusable controls, project pagination
and search boundaries, contact workflows and accessibility, theme
preferences, navigation focus, and application-level route/API flows.

The `TypedSelect` invalid-value guard was a measurable branch gap;
its focused four-test suite now covers 100% of statements, branches,
functions, and lines. Unused learning-demo components remain uncovered
because they are not part of the active portfolio routes.

Final frontend lint, regression tests, and production build passed.