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