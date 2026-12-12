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