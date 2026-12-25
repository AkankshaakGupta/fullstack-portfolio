# Frontend Performance

How the frontend stays small and responsive, what has been measured, and what has not.

## Bundle size

Budgets are checked in CI on every push to `master` and on pull requests. The build fails
if a budget is exceeded or if the project detail code joins the initial bundle.

| Measurement              | 13 Dec 2026 | 23 Dec 2026 |  Budget |
| ------------------------ | ----------: | ----------: | ------: |
| Initial JavaScript, raw  |  280.38 KiB |  311.98 KiB | 320 KiB |
| Initial JavaScript, gzip |   87.67 KiB |   98.35 KiB | 100 KiB |
| Initial CSS, gzip        |    4.50 KiB |    5.65 KiB |   6 KiB |
| Deferred JavaScript, raw |    2.50 KiB |    8.46 KiB |       — |

The 23 December figures come from
[this CI run](https://github.com/AkankshaakGupta/fullstack-portfolio/actions/runs/51288933424).
Gzip sizes there are estimates. On 25 December the live site sent the same JavaScript file
as 98.3 KiB with gzip and the CSS as 5.6 KiB.

Initial JavaScript has 1.65 KiB of its gzip budget left, so new features need to be
deferred or offset by removing code.

To reproduce the figures:

```powershell
npm --prefix client run check:performance   # budget tests, build and budget check
npm --prefix client run build:analyze       # size breakdown from the Vite manifest
```

## Design decisions

### Loading

- Project data ships with the client, so projects render before the API responds.
- The project detail page is loaded with `React.lazy`; its page shell and `main` landmark
  stay in place, so focus and accessible loading feedback are preserved.
- If that code fails to download, the error screen offers a full reload. React caches a
  failed lazy import, so retrying the render alone would not fetch it again.

### Rendering

- Project cards and the Skills, Certifications and Open Source sections are memoized, and the
  theme context value is stable.
- Outdated project requests are cancelled and their results ignored.
- Pagination runs on the server, as do search and filtering, whose controls are currently hidden. The current dataset is small, so this
  is a design choice for larger collections, not a measured speed gain.

### HTTP caching

- Successful project responses use `private, max-age=60, must-revalidate` with an ETag.
- A repeat request with a matching ETag returns 304 without a body, confirmed on the live
  API on 25 December 2026. The server may still read the database to answer it.
- Project errors use `no-store`.

## Known limits

- **No Lighthouse scores or Core Web Vitals are recorded**, for desktop or mobile, so this
  project makes no claim about loading speed or a percentage improvement.
- A mobile layout shift (CLS) of 0.8 was noted before the first deployment. It has not been
  measured again, so treat it as an open issue.
- There is no real-user performance monitoring.
- The first API response after an idle period can take over 20 seconds; see
  [deployment.md](deployment.md#known-limits).
- Bundle analysis covers built files, not every request a browser makes.
