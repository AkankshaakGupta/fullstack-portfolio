# Accessibility, Performance and SEO

## Day 18 Step 1 — Initial Baseline

### Source Baseline

Branch: master

Commit:
782b600d0dc56550c3fd3c9e04fcb497556b624c

### Testing Environment

Browser:
Browser version:
Frontend production preview:
Backend production build:
Audit date:

### Lighthouse — Desktop

Performance:
Accessibility:
Best Practices:
SEO:

### Lighthouse — Mobile

Performance:
Accessibility:
Best Practices:
SEO:

### Performance Metrics

| Metric      | Desktop | Mobile |
| ----------- | ------- | ------ |
| FCP         |         |        |
| LCP         |         |        |
| TBT         |         |        |
| CLS         |         |        |
| Speed Index |         |        |

### Existing Accessibility Controls

- Semantic page structure.
- Skip navigation.
- Route focus management.
- Form accessibility.
- Navigation ARIA attributes.
- Dynamic status announcements.
- Global reduced-motion handling for animation, transitions and scrolling.

### Findings Requiring Investigation

- Pagination focus loss during loading.
- Responsive layout and zoom behavior.

### Existing SEO

- Document language.
- Static title and description.
- Responsive viewport metadata.

### SEO Improvements

- Route-specific titles and descriptions.
- Open Graph and Twitter Card metadata.
- Route-aware canonical URLs and robots directives.
- Sitemap and structured data remain future work.

### Verification Limitations

Lighthouse results represent laboratory tests.

Production field performance and indexing
cannot be established from localhost.

### Next Step

Day 18 Step 2:
Semantic HTML, landmarks and heading hierarchy.

## Day 18 Step 2 — Semantic HTML

### Source Inspected

782b600d0dc56550c3fd3c9e04fcb497556b624c

### Improvements

- Semantic technology lists in Hero.
- Named project article landmarks.
- Semantic project technology lists.
- Descriptive portfolio brand link.
- Heading hierarchy verification.
- Duplicate ID and ARIA reference checks.

### Architecture

Existing semantic page structure retained.
Existing visual presentation retained.
No new dependencies.

### Verification

Focused regression tests:
Frontend quality gate:
Heading hierarchy:
Duplicate IDs:
Broken ARIA references:

### Initial Browser Baseline

Desktop Lighthouse: 66 / 96 / 96 / 91
Mobile Lighthouse: 65 / 96 / 96 / 91

Keyboard accessibility: 16/16 passed.

### Performance Investigation

Desktop TBT: 2790 ms.
Mobile TBT: 11230 ms.

Main-thread bottleneck investigation required
before making performance optimization claims.

### Next Step

Day 18 Step 3:
Keyboard navigation and focus management.

## Theme Contrast and Reduced Motion Verification

### Improvements

- Updated light-theme success and error colors to meet WCAG AA text contrast
  on muted surfaces.
- Replaced fixed white/gray surfaces and foreground colors with theme tokens
  across project cards, filters, contact actions and section cards.
- Added contrast checks for light/dark semantic color pairs and key component
  styles; text pairs require at least 4.5:1 contrast and focus colors 3:1.
- Applied the reduced-motion preference globally to disable CSS animations and
  transitions and turn off smooth scrolling.

### Verification

- Contrast and reduced-motion tests: passed.
- Related component, theme and announcement tests: passed.
- Frontend lint and production build: passed.

## Responsive Layout and Mobile Accessibility

### Improvements

- Removed the fixed 320px body minimum so narrow viewports and zoomed layouts
  can reflow without forcing a wider page.
- Stretched project search controls to the available width on narrow screens.
- Set the project page-size control to a 44px minimum height and retained the
  mobile navigation toggle's 44px touch target.

### Verification

- Responsive and accessibility regression tests: passed.
- Related component tests: passed (112 tests across 7 files).
- Frontend lint and production build: passed.

## Page Metadata and Route-Specific SEO

### Improvements

- Added route-specific titles and descriptions for the homepage and project
  details, using project content after it loads.
- Added Open Graph and Twitter Card metadata and update the canonical URL from
  the current origin and route, excluding query parameters.
- Marked missing, invalid, and failed routes `noindex, nofollow`; restored
  indexable metadata when navigating back to a valid route.
- Kept a complete static homepage title, description, and social metadata in
  the HTML document for the initial response.

### Verification

- Route metadata regression tests cover homepage, project detail, errors, and
  navigation between routes.
- Client-side metadata updates do not replace server rendering or prerendering;
  crawler and social-card behavior should be checked against the deployed site.

  ## Day 18 Step 9 — Final Browser Verification

### Source Inspected

e01fb4331570655add80959170aa077cb07ab628

### Performance Investigation

The original mobile Lighthouse report
identified browser extension interference.

QuillBot content script:
7831.98 ms total execution cost.

Portfolio JavaScript resource:
2418.39 ms total execution cost.

Original results are retained as historical,
extension-contaminated measurements.

### Corrective Actions

- Extension-free browser benchmarking.
- Valid robots.txt response.
- Correct CSP header delivery.
- Verification of contrast and favicon fixes.
- Consolidated browser regression checks.

### Final Lighthouse Results

Desktop:
Mobile:

### Accessibility

Light-theme score:
Dark-theme score:

### Verification

Release quality gate:
Performance quality gate:
Coverage verification:
Consolidated browser checks:

### Remaining Deployment Work

- Production CSP headers.
- Production canonical URLs.
- Sitemap generation.
- Absolute social sharing URLs.
- HTTPS and public indexing verification.

### Next Step

Day 18 Step 10:
Documentation and consolidated Git commit.
