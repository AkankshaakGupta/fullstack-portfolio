# Frontend Performance

## Day 14 Baseline

Inspected source commit:
1d6bfc9c6aa056fc787dbeab29e9b8743820b180

## Architectural Audit

- ProjectCard already uses React.memo.
- useAsyncResource uses memoization,
  request cancellation and stale-result protection.
- AppRoutes currently uses static imports.
- FeaturedWork performs filtering during rendering.
- Duplicate route rendering identified in main.tsx.

## Corrective Changes

Removed the redundant Routes block from main.tsx.
AppRoutes is the single route configuration.

Verification status:

## Benchmark Environment

- Browser and version:
- Device mode: Mobile
- Server: Vite production preview
- Lighthouse runs: 3
- Measurement: Median
- Local benchmark commit:

## Baseline Results

- Performance score:
- FCP:
- LCP:
- TBT:
- CLS:
- Speed Index:
- JavaScript bundle size:
- JavaScript gzip size:
- CSS bundle size:
- Initial API request count:
- API response duration:

## Optimization Strategy

Measure before optimizing.
Preserve existing application behavior.
Avoid unnecessary memoization.
Verify functional regression after each change.
Compare results using consistent conditions.

## React Rendering Analysis

Source commit:
f9813c65948d55e7c303913467c6557bfbfcf23e

Environment:
React development build with StrictMode.

### Profiled Interactions

- Initial homepage rendering
- ProjectCard detail toggling
- Technology filter changes
- Search input changes
- Theme preference changes

### Existing Optimizations

- ProjectCard uses React.memo.
- Resource hooks support request cancellation.
- ProjectCard expansion state remains local.

### Potential Improvements

- Stable static data references in App.
- ThemeContext value identity.
- Measured project filtering optimization.
- Route-level code splitting.

### Actual Profiling Results

Record measured commits, rendering durations,
affected components and rendering reasons.

No optimization benefit is claimed before
comparative measurement.

## Route-Level Code Splitting

### Day 14 Step 4

Source inspected:
705dda5409ed8cf711b0cf710b99915757ffaf37

### Implementation

- Preserve eager homepage rendering.
- Retain a lightweight ProjectDetailsPage shell.
- Extract deferred ProjectDetailsContent.
- Load detail content through React.lazy.
- Adapt the named export to React.lazy.
- Provide module-loading feedback through Suspense.
- Preserve existing API loading and error states.
- Preserve the main landmark during loading.
- Retain the existing RouteErrorBoundary.

### Verification

- Direct project URL:
- Filtered return navigation:
- Destination focus:
- API failure and retry:
- Separate JavaScript chunk:
- Initial network payload:

### Bundle Comparison

Before:
After:
Initial JavaScript reduction:

### Remaining Considerations

- Deterministic Suspense fallback testing.
- Dynamic import failure recovery.
- Potential first-navigation latency.

## Suspense and Module Loading Recovery

### Day 14 Step 5

Source inspected:
a08a0332a9c8b2a149e29dfe36c21ff1f78b700b

### Implementation

- Preserve the eager project page shell.
- Preserve accessible Suspense loading feedback.
- Introduce LazyModuleLoadError.
- Classify rejected lazy imports at their origin.
- Provide reload recovery for module failures.
- Preserve ordinary rendering retry behavior.
- Preserve API loading and retry behavior.

### Regression Testing

- Deterministic module and API loading transitions.
- Main landmark identity and focus preservation.
- Rejected module import handling.
- Accessible reload control.
- Navigation back to the portfolio.
- Existing application integration tests retained.

### Actual Verification

Tests passed:
Tests failed:
Browser recovery:
Coverage:

### Limitations

React caches rejected lazy loader promises.
Resetting an Error Boundary alone does not
guarantee another module download.

Full-page reload may recover from transient
network failures or outdated deployment assets,
but recovery is not guaranteed.

## Search Performance and Deferred Rendering

### Day 14 Step 6

Source inspected:
e1140e3ae172ab53ad1f15b5b9d629fbd8efff91

### Existing Architecture

- URL-based search and technology filtering.
- Client-side filtering of loaded project data.
- Replace navigation for search changes.
- Existing memoized ProjectCard components.
- Pure filtering utility with ten existing tests.

### Performance Experiment

Compared immediate and deferred rendering
using 2,000 synthetic project records.

Measured results:
Observations:

### Production Decision

Retain synchronous filtering unless profiling
demonstrates a meaningful performance problem.

Avoid unnecessary debouncing of local search.

Temporary performance experiment removed
from the production application.

### Regression Verification

- Search results update correctly.
- Technology filters combine with search.
- Reset restores all projects and search focus.
- Filtering does not trigger additional API calls.

### Corrective Maintenance

Completed the missing module error classification
in RouteErrorBoundary from Day 14 Step 5.

Actual test results:

## Network Efficiency and HTTP Caching

### Day 14 Step 7

### Strategy

- Browser-managed HTTP caching.
- Successful project responses are cacheable
  for 60 seconds in private caches.
- Stale responses require revalidation.
- Express ETag support retained.
- Project failures use no-store.
- No new contact response caching.
- Existing AbortController behavior retained.

### Regression Verification

- Project list and detail cache headers.
- Conditional GET and HTTP 304.
- Changed representation and updated ETag.
- Invalid ID and missing project responses.
- Infrastructure failure responses.

### Measured Results

Server requests before:
Server requests after:
Full response transfers before:
Full response transfers after:
Transferred bytes before:
Transferred bytes after:

### Limitations

HTTP caching does not guarantee concurrent
application request deduplication.

Conditional responses can still require
database reads and response serialization.

Project data may remain cached during
the configured freshness period.

Explicit application cache invalidation
will be reconsidered when mutations
are introduced.

## Production Bundle Analysis

### Day 14 Step 8

Remote source inspected:
e1140e3ae172ab53ad1f15b5b9d629fbd8efff91

Steps 6-8 developed locally.
Remote verification pending end-of-day commit.

### Implementation

- Added dependency-free Node.js bundle analyzer.
- Added build:analyze package script.
- Analyze Vite manifest static dependencies.
- Deduplicate shared chunk filenames.
- Measure generated JavaScript and CSS.
- Estimate gzip sizes.
- Identify dynamic entry chunks.
- Preserve existing Vite configuration.

### Static Asset Audit

- Reviewed imported source assets.
- Reviewed public directory assets.
- Removed confirmed unused assets, if applicable.
- Retained existing system font stack.

### Actual Build Results

Initial JavaScript raw:
Initial JavaScript gzip:
Other JavaScript:
Total JavaScript:
Initial CSS:
Build duration:
Project details deferred:

### Limitations

Manifest analysis does not represent every
runtime network request.

Gzip estimates do not establish actual
production server compression.

Performance budgets will be introduced
after recording the measured build.

## Performance Regression and Bundle Budgets

### Day 14 Step 9

### Measured Step 8 Baseline

- Initial JavaScript raw: 280.38 KiB
- Initial JavaScript gzip: 87.67 KiB
- Other JavaScript raw: 2.50 KiB
- Initial CSS raw: 23.93 KiB
- Initial CSS gzip: 4.50 KiB
- Build duration: 5.21 seconds
- Deferred project details: Verified
- Total manifest JavaScript: Recheck analyzer

### Performance Budgets

- Initial JavaScript raw: 320 KiB
- Initial JavaScript gzip: 100 KiB
- Initial CSS gzip: 6 KiB
- Project details must remain deferred.

### Automated Verification

- Dependency-free budget evaluator.
- Seven Node.js budget regression tests.
- Manifest-based deferred chunk verification.
- Nonzero exit code on budget violations.
- Dedicated check:performance command.

### Final Local Verification

Budget tests:
Performance quality gate:
Frontend quality checks:
Backend quality checks:

### Lighthouse Benchmark

Performance score:
FCP:
LCP:
TBT:
CLS:
Speed Index:

### Limitations

- Gzip estimates are not actual server
  compression measurements.
- Initial graph analysis does not capture
  every runtime network request.
- Original Day 14 Lighthouse baseline
  was not recorded.
- Build duration is environment-dependent.
- CI enforcement remains a future milestone.

## Day 14 — Final Performance Summary

### Completed Implementation

- Single application routing tree.
- Stable static data references.
- Targeted component memoization.
- Stable theme context values.
- Route-level code splitting.
- Accessible Suspense loading states.
- Lazy module failure recovery.
- Search performance analysis.
- Browser HTTP caching and ETag support.
- Manifest-based bundle analysis.
- Automated performance budgets.

### Step 8 Reported Bundle Baseline

- Initial JavaScript raw: 280.38 KiB
- Initial JavaScript gzip: 87.67 KiB
- Initial CSS raw: 23.93 KiB
- Initial CSS gzip: 4.50 KiB
- Other JavaScript: 2.50 KiB
- Total JavaScript: Recheck actual analyzer output
- Build duration: 5.21 seconds

### Performance Budgets

- Initial JavaScript raw: 320 KiB
- Initial JavaScript gzip: 100 KiB
- Initial CSS gzip: 6 KiB
- Deferred project details: Required

### Final Verification

Frontend quality gate:
Backend quality gate:
Security tests:
MongoDB integration tests:
Performance budget tests:
Performance quality gate:
Browser regression audit:

### Benchmark Limitations

Original pre-optimization Lighthouse results
were not recorded.

Gzip estimates represent local compression
measurements, not verified production transfers.

No unsupported percentage improvement in
loading speed is claimed.

## Day 15 — Server-side Pagination

### Implementation

- Migrated project browsing to server-side
  pagination and filtering.
- Added 300 ms search debouncing.
- Preserved request cancellation and
  stale-response protection.
- Retained HTTP caching and ETags.
- Removed redundant unpaginated homepage
  requests.
- Preserved deferred project detail loading.

### Day 14 Baseline

Initial JavaScript raw: 280.38 KiB
Initial JavaScript gzip: 87.67 KiB
Initial CSS gzip: 4.50 KiB

### Day 15 Measurements

Initial JavaScript raw:
Initial JavaScript gzip:
Initial CSS gzip:
Deferred project details:
Performance quality gate:

### Limitations

No measured improvement in response time
or rendering speed is claimed without
comparative benchmarking.

The current portfolio dataset is small.
Server-side pagination demonstrates an
architecture suitable for larger collections.

## Day 19 — Production Performance Verification

Date: 17 December 2026

Environment: Render production deployment

URL:
https://akanksha-gupta-portfolio-1.onrender.com/

| Metric         | Desktop      | Mobile       |
| -------------- | ------------ | ------------ |
| Performance    | Not recorded | Not recorded |
| Accessibility  | Not recorded | Not recorded |
| Best Practices | Not recorded | Not recorded |
| SEO            | Not recorded | Not recorded |
| FCP            | Not recorded | Not recorded |
| LCP            | Not recorded | Not recorded |
| TBT            | Not recorded | Not recorded |
| CLS            | Not recorded | Not recorded |
| Speed Index    | Not recorded | Not recorded |

### Observations

Record backend cold-start behavior, subsequent
page-load results and remaining performance issues.

### Final Status

Production performance measurements are not recorded in the table above. The recorded manual production verification is documented in [deployment.md](deployment.md) and [project-summary.md](project-summary.md). Current desktop/mobile Lighthouse measurements should be captured separately before making numerical performance claims.
