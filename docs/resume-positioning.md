# Resume and Professional Portfolio Positioning

Day 20 — Step 8

Source inspected: `902a74980bb7926cc7b1788b3dccade5a3b03af4` (`master`).

This guide translates the implemented personal portfolio into accurate,
role-specific resume and professional profile content. It does not modify
a resume or an external profile. All proposed wording should be reviewed
against the candidate's actual employment history before use.

- Repository: https://github.com/AkankshaakGupta/akanksha-gupta-portfolio
- Live portfolio: https://akanksha-gupta-portfolio-1.onrender.com/
- [Project summary and recorded evidence](project-summary.md)
- [Architecture walkthrough](architecture.md)
- [Technical demonstration](project-demo.md)
- [Project decisions and STAR stories](project-challenges.md)

## 1. Positioning strategy

Lead with professional frontend engineering experience, not the fact that
this project was built as part of a learning roadmap. The personal project
supports a broader software engineering profile through demonstrable
React, TypeScript, Express, and MongoDB implementation.

Keep two kinds of experience distinct:

- **Professional experience:** enterprise fintech frontend development,
  Angular, TypeScript, RxJS, REST API integration, payment workflows,
  reusable UI and testing; listed as employment where applicable.
- **Personal project:** a deployed React and TypeScript portfolio with a
  Node.js/Express REST API and MongoDB persistence; listed under Projects.

The portfolio's project cards describe selected professional work. They
do not mean this repository implements a production payment processor,
settlement platform or enterprise transaction management service.

The homepage currently describes a frontend engineer with 3.5+ years of
fintech experience. Confirm that figure against employment dates when
updating the resume. Do not convert it into 3.5+ years of React, Node.js,
or MongoDB professional experience.

### Target roles

| Target | Positioning priority |
|---|---|
| Frontend Engineer / Software Engineer (Frontend) | Enterprise UI experience, TypeScript, React and Angular, asynchronous UI, testing |
| Angular Developer | Professional Angular, RxJS, enterprise workflows; React project as breadth |
| React Developer | React project, reusable components, hooks, routing, testing; distinguish actual professional React work |
| Software Development Engineer (SDE-2, Frontend) | Feature ownership, architecture, API integration, correctness, engineering trade-offs |
| Full-Stack Developer (frontend-focused) | End-to-end personal project, Express, MongoDB, shared contracts and deployment |

Prioritize roles matching actual work experience. The project gives
credible evidence of broader skills, but is not a substitute for
professional backend experience or production operations at scale.

## 2. Recommended resume project entry

Place this after Professional Experience in a Projects section. Keep the
description concise; use two or three relevant bullets rather than listing
every feature.

**Full-Stack Developer Portfolio | Personal Project | 2026**

Technologies: React, TypeScript, Vite, React Router, Node.js, Express,
MongoDB Atlas, Vitest, React Testing Library, Supertest, Render.

GitHub: https://github.com/AkankshaakGupta/akanksha-gupta-portfolio

Live: https://akanksha-gupta-portfolio-1.onrender.com/

- Built and deployed a full-stack portfolio using React, TypeScript,
  Express and MongoDB Atlas, with reusable components, shared typed API
  contracts and layered backend architecture.
- Implemented URL-driven project filtering, 300 ms debounced search,
  server-side pagination, request cancellation and route-level lazy loading.
- Developed validated contact submission with MongoDB-backed idempotency,
  automated frontend/API/database regression tests, and security and
  performance quality checks.

These bullets are an implementation-focused option, not a claim that
the latest commit was freshly tested during this step. Adjust wording
to match personal ownership. The project date refers to this portfolio,
not employment tenure.

### Compact version (limited resume space)

**Full-Stack Developer Portfolio | React, TypeScript, Node.js, MongoDB**

- Built and deployed a React/Express portfolio with shared API contracts,
  URL-driven search, filtering, server-side pagination and MongoDB persistence.
- Implemented asynchronous request cancellation, validated idempotent contact
  submissions, automated regression tests and bundle performance budgets.

Add the GitHub and live links directly to the project heading or a short
dedicated line. Avoid excessive visual elements or icons that replace
readable text.

## 3. Role-specific bullet alternatives

Choose one version for each application; do not add all versions to a
single resume.

### Frontend / React roles

- Built reusable React and TypeScript components with custom hooks, URL-based
  state, accessible form feedback and route-level lazy loading.
- Implemented debounced server-side search, pagination, cancellation of
  outdated requests and runtime API response validation.
- Added component and application integration tests using Vitest and React
  Testing Library, with automated bundle performance budgets.

### Frontend-focused full-stack roles

- Developed a React/Express application using a shared TypeScript contracts
  package and modular routes, controllers, services and repositories.
- Implemented MongoDB-backed filtering and pagination, validated contact
  submissions, and safe retries using idempotency keys and a unique partial index.
- Added API and real-database integration tests, security middleware and
  release checks; deployed frontend and backend to Render with MongoDB Atlas.

### SDE-2 frontend roles

- Designed a modular React/TypeScript portfolio with clear presentation,
  API, shared-contract and persistence boundaries.
- Implemented resilient asynchronous workflows, including request cancellation,
  stale-response protection, retry handling and route-level error recovery.
- Established testable API contracts, regression coverage and automated bundle
  checks as part of a documented deployment workflow.

### Angular roles

Use the original professional Angular achievements as the primary evidence.
For the personal project, use one compact React/TypeScript bullet to show
transferable frontend architecture, testing and API integration skills.
Do not describe this React portfolio as an Angular implementation.

## 4. Professional summary options

### Recommended: broad frontend engineering roles

Frontend Engineer with 3.5+ years of experience developing enterprise fintech
applications using Angular, TypeScript, RxJS and REST APIs. Experienced in
payment workflows, reusable UI components, transaction browsing, unit testing
and cross-functional feature delivery. Extended full-stack development
capabilities through a deployed React, Node.js, Express and MongoDB portfolio.

### Alternative: frontend-focused software engineering roles

Software Engineer focused on frontend development, with 3.5+ years of
enterprise fintech experience in Angular and TypeScript. Skilled in
component-based architecture, API integration, complex workflows and automated
testing, with hands-on React and full-stack project experience using Express
and MongoDB.

Use the full-stack wording only where the role benefits from it.
Do not change the official title of previous employment to match a vacancy.

## 5. Skills section and evidence boundaries

| Category | Suggested skills, subject to actual experience |
|---|---|
| Core frontend | Angular, TypeScript, JavaScript, RxJS, HTML, CSS |
| React and UI | React, React Router, hooks, component architecture, responsive UI, accessibility |
| Backend / project experience | Node.js, Express, REST APIs, MongoDB, MongoDB Atlas |
| Quality | Unit testing, component testing, integration testing, Vitest, React Testing Library, Supertest |
| Engineering | Git, GitHub, API contracts, request cancellation, validation, performance budgets, Render |

Use relevant keywords naturally and remove technologies that cannot be
explained in an interview. Do not infer Next.js, Redux, microservices,
GraphQL, Docker, Kubernetes, AWS deployment, or automated CI/CD from this
repository. If supported by separate professional work, list those
independently and be ready to describe that evidence.

## 6. Evidence register

| Resume claim | Source evidence |
|---|---|
| Modular typed architecture | [Shared contracts](../shared/src/index.ts), [Express factory](../server/src/app.ts) |
| Search debouncing (300 ms) | [useProjectsPage](../client/src/hooks/useProjectsPage.ts) |
| Request cancellation and stale response protection | [useAsyncResource](../client/src/hooks/useAsyncResource.ts) |
| Runtime API validation | [Projects API](../client/src/services/projectsApi.ts) |
| MongoDB-backed filtering and pagination | [Mongo project repository](../server/src/repositories/mongoProjectRepository.ts) |
| Safe keyed contact retry | [Contact form](../client/src/components/Contact/ContactForm.tsx), [Mongo contact repository](../server/src/repositories/mongoContactRepository.ts), [database constraints](../server/src/database/ensureDatabase.ts) |
| Frontend application tests | [App integration tests](../client/src/App.integration.test.tsx) |
| API pagination and security tests | [Pagination integration](../server/tests/projectPagination.integration.test.ts), [Security integration](../server/tests/security.integration.test.ts) |
| Real MongoDB integration tests | [MongoDB integration](../server/tests/mongo/database.mongo.integration.ts) |
| Performance budget tests | [Budget tests](../client/scripts/bundle-budgets.test.mjs), [Performance documentation](performance.md) |
| Hosting and manual verification | [Deployment](deployment.md), [Project summary](project-summary.md) |

### Metrics: use only with the correct scope

| Evidence | Accurate interpretation |
|---|---|
| 33/33 manual production checks (9 API + 12 security/HTTPS/SEO + 12 end-to-end) | Recorded Day 19 manual verification, not an automated E2E suite or independent security audit |
| 335 frontend and 345 backend ordinary tests | Recorded historical milestones, not freshly measured totals for the current release |
| 98 focused security tests | Historical subset of backend tests; do not add these to backend totals |
| 38 real MongoDB tests | Historical milestone; later tests may change the number |
| 86.13% frontend statement and 79.89% backend statement coverage | Historical recorded measurements, not final current coverage |
| 320 KiB raw / 100 KiB estimated gzip initial JS ceilings and 6 KiB estimated gzip CSS ceiling | Configured initial bundle budgets, not measurements or improvements |
| 280.38 KiB raw / 87.67 KiB estimated gzip initial JS | Day 14 reported build estimate, not the current production result |

Sources: [Progress log](PROJECT_PROGRESS.md), [Quality guide](quality-interview-guide.md),
[Performance report](performance.md), [Project summary](project-summary.md).

Optional evidence-driven bullet, when relevant:

- Deployed the portfolio with 33 documented manual production verification
  checks across API integration, security/HTTPS/SEO and end-to-end workflows.

Prefer implementation-focused bullets on a short resume. The manual
verification count is useful context, not a business impact metric.
Do not claim a percentage performance improvement, customer adoption,
production traffic volume, 100% coverage, automated real-browser E2E,
independent security certification, or high-traffic scalability from
this project's evidence. Final coverage and production Lighthouse scores
remain unrecorded in the summary/report. Older README sections describe
earlier implementation phases; consult the latest source and release
documentation for current behavior.

## 7. Professional portfolio and profile positioning

### Suggested LinkedIn headline

Frontend Engineer | Angular, React & TypeScript | Enterprise FinTech |
Full-Stack Project Experience | REST APIs

### Suggested LinkedIn project description

Built and deployed a personal full-stack developer portfolio to demonstrate
React, TypeScript, Node.js, Express and MongoDB Atlas in an end-to-end
application. The project includes URL-driven filtering and server-side
pagination, resilient request handling, shared API contracts, validated
contact submissions, integration tests and performance budgets.

GitHub: https://github.com/AkankshaakGupta/akanksha-gupta-portfolio
Live demo: https://akanksha-gupta-portfolio-1.onrender.com/

### Portfolio and GitHub review

- Keep the current frontend-engineering identity; broaden the description
  through truthful project evidence instead of inflating the job title.
- Verify that the repository and deployed URL open for intended recipients.
- Verify that the LinkedIn URL in the contact section points to the
  intended current profile; check the actual URL before making a change.
- Ensure the resume links, GitHub profile, portfolio and LinkedIn project
  descriptions refer to the same project.
- Keep professional case studies separate from the application features.
- Feature the repository on GitHub and add its live URL to the profile,
  if desired and supported by the account settings.
- Add the project to LinkedIn Featured or Projects after reviewing the
  public description. No external profile edits were made by this step.
- Do not publish confidential employer code, client records, credentials,
  environment variables, personal contact submissions or private interview notes.

## 8. Interview bridge

**Question: You have professional Angular experience. Why should we
consider you for a React or broader frontend role?**

"My primary professional background is enterprise frontend engineering
with Angular and TypeScript. Many of those engineering problems carry
across frameworks: reusable UI, asynchronous state, API contracts,
validation, reliability and testing. I built this React portfolio to
demonstrate how I apply those foundations in React and extend them through
an Express API and MongoDB. I can walk through both the implementation and
its limitations."

**Question: Is this a production-grade application?**

"It is a deployed personal application with documented production
verification, automated tests and explicit engineering quality gates.
It is not a large-scale commercial service. Free-tier cold starts,
real-browser E2E automation, production load testing, independent security
assessment and monitoring remain limitations."

Practice the answers in your own words. Use the [demo guide](project-demo.md)
to point to concrete implementation evidence instead of memorizing buzzwords.

## 9. Apply and verify

1. Choose the target role and copy the appropriate project entry into a
   personal Projects section in the resume.
2. Keep actual professional employment achievements ahead of the personal
   portfolio, and verify the experience duration against dates.
3. Select a small set of skills aligned with the job description and
   explain each with a source file or real professional example.
4. Check the two public project links, relevant external profile links and
   spelling; review the exported resume for readable text and clickable links.
5. Rehearse the interview bridge and two technical follow-up explanations.
6. Synchronize the local repository. In PowerShell:

   ```powershell
   git status
   git pull --ff-only origin master
   git log -1 --oneline
   code docs/resume-positioning.md
   ```

   Pull only with a clean working tree; preserve any uncommitted user
   changes rather than overwriting them.

## 10. Completion checklist

- [ ] Documentation synchronized locally.
- [ ] Selected resume project description reviewed for personal ownership.
- [ ] Resume summary and skills wording match actual experience.
- [ ] Project links and the intended professional profile reviewed.
- [ ] Unsupported claims and outdated metrics removed.
- [ ] Frontend and full-stack role positioning practised.
- [ ] Interview bridge rehearsed.

Step 8 is complete after the candidate reviews and applies the intended
positioning, verifies their links and practises the explanation. The
actual resume and external profiles are not changed by this repository
documentation update.

Next: Day 20 Step 9 — Mock Technical Interview.
