# Mock Technical Interview — Day 20 Step 9

Source inspected: `ff1f7ce4afdfc180863c0856e120b48d48ce2a4c` (`master`).

This is a 60-minute practice interview for a frontend-focused Software Engineer
or SDE-2 candidate with enterprise Angular/TypeScript experience and a personal
React/Express/MongoDB portfolio. The role focus is a practice assumption,
not a specific employer's interview format. Questions are grounded in this
repository and the candidate's own professional experience.

This document does not record an interview as passed. No interview answers
have been assessed and no new software tests were run when preparing it.

## 1. Interview rules

- Answer from memory first, as if speaking to an interviewer.
- Explain the problem, implementation, trade-off, and verification.
- If a term or feature is unfamiliar, acknowledge it and reason from what you know.
- Distinguish professional work from the personal portfolio; the project cards
  describe prior work, not payment processing implemented by this application.
- Use concise answers (roughly 60–90 seconds for most conceptual questions).
- Use the coding exercise as written; do not consult the reference solution
  until your first attempt is complete.
- Keep all examples generic or anonymized; no employer secrets, customer data,
  production credentials, or unnecessary production database writes.

Preparation references (review after the first mock):

- [Architecture](architecture.md)
- [Frontend revision](frontend-interview-guide.md)
- [Backend revision](backend-interview-guide.md)
- [Quality revision](quality-interview-guide.md)
- [STAR and decisions](project-challenges.md)
- [Technical demo](project-demo.md)
- [Professional positioning](resume-positioning.md)

## 2. Interview structure

| Round | Duration | Questions | Maximum points |
|---|---:|---|---:|
| A. Introduction and project ownership | 5 min | Q1–Q2 | 10 |
| B. React, JavaScript and TypeScript | 15 min | Q3–Q7 | 25 |
| C. REST APIs, Express and MongoDB | 10 min | Q8–Q11 | 20 |
| D. Testing, security and performance | 10 min | Q12–Q14 | 15 |
| E. Practical coding and test design | 10 min | Q15–Q17 | 15 |
| F. Engineering judgment and STAR | 10 min | Q18–Q20 | 15 |
| **Total** | **60 min** | **20 scored questions** | **100** |

The interviewer may ask additional follow-ups. These clarify the current
question's score and do not add extra points.

## 3. Interview questions (answer before reading the reference)

### Round A — Introduction and ownership

**Q1. Tell me about yourself in 60–90 seconds.**

Describe your professional enterprise frontend experience, core strengths, and
the purpose of your personal portfolio. Explain why your background fits a
frontend or frontend-focused full-stack role.

Follow-up: What did you personally own, rather than what the team delivered?

**Q2. Walk me through your portfolio's architecture.**

Trace the homepage project-list request from React through Express to MongoDB.
Describe how the client and server share types while validating actual input
and output. Walk through what happens when the API fails.

Follow-up: Why separate components, hooks, API services, controllers, services
and repositories rather than putting everything in one file?

### Round B — React, JavaScript and TypeScript

**Q3. How is React different from Angular?**

Compare component rendering and state ownership, DI/services versus hooks and
composition, and how RxJS-style asynchronous patterns relate to React.
Explain one benefit and one trade-off of each; both can support well-structured
enterprise applications.

**Q4. A user searches for "angular" and then "react". The first request is slow,
and returns after the second request. How do you prevent stale results?**

Explain the current project design, what triggers the effect, the cleanup, and
what happens before the new debounced search value is ready.

Follow-up: Is debouncing sufficient on its own? What if a loader ignores the
abort signal?

**Q5. Explain when to use useState, useReducer, useRef, useMemo and useCallback.**

Use concrete examples from the contact form, async resource hook or search.
Explain why memoization is not a default optimization for every function and
value, and why a ref update does not itself trigger rendering.

Follow-up: What is a stale closure, and how can a dependency error cause one?

**Q6. Why store search, technology, page and page size in the URL?**

Describe navigation, back/forward behavior, sharable state, normalization,
and the transition back from a project detail. What happens if the user
changes search while on a later page?

Follow-up: Distinguish local UI state (for example, a disclosure toggle) from
navigation state.

**Q7. Does a TypeScript type guarantee an HTTP response is valid at runtime?**

Describe a discriminated union for loading/success/error or the contact
response. Explain why a runtime guard is still required, including behavior
when an unexpected JSON shape or non-success HTTP status is received.

### Round C — REST APIs, Express and MongoDB

**Q8. Why use Express on top of Node.js, and how does a request reach a repository?**

Describe the responsibilities of middleware, route, controller, service,
repository and database. Explain the purpose of the application factory and
dependency injection for tests.

Follow-up: Does Node's event loop make all CPU-bound code non-blocking?

**Q9. Design and explain the project-pagination endpoint.**

Use the actual GET /api/projects/page request with page, pageSize, search and
technology. Explain normalization, validation, literal regex search,
deterministic ordering, skip/limit and filtered count.

Follow-up: What breaks or becomes expensive with a very large, frequently
changing collection? When would you choose cursor pagination or search indexes?

**Q10. The contact POST succeeded in the database, but the response was lost.
The user retries. How do you avoid a duplicate submission?**

Explain the idempotency key, payload comparison, unique partial index,
concurrent inserts, and status codes. Explain the difference between retry
with the same values and reuse of a key with different values.

Follow-up: Why would a client-side disabled submit button or a preliminary
findOne check alone not solve this problem?

**Q11. MongoDB becomes temporarily unavailable while Express is still running.
How should the system behave?**

Discuss liveness versus readiness, safe error responses, client loading/error
and retry behavior, connection management, and graceful shutdown. Explain the
separation between local MongoDB integration tests and production Atlas.

Follow-up: What would you monitor in a larger deployment?

### Round D — Testing, security and performance

**Q12. How would you test the stale-search and duplicate-contact scenarios?**

Explain the difference between unit, component, integration and real-database
tests. Describe controlling out-of-order promises, testing the observable
UI, exercising the API, and asserting the count of stored documents.

Follow-up: Why does 100% mock-based coverage not prove concurrency safety?

**Q13. Which security controls are implemented, and what do they not guarantee?**

Explain server-side validation, request body limits, CORS, security headers,
rate limiting and safe errors. Distinguish CORS from authentication and
authorization. Explain why an allowed Origin is not proof of user identity.

Follow-up: Why should secrets not appear in frontend build variables?

**Q14. The site feels slow. How would you investigate instead of immediately
adding memoization?**

Separate React rendering, network timing, cold starts, JavaScript execution,
and layout shift. Explain route-level lazy loading, debounce, caching,
bundle budgets, and how you would measure before and after a change.

Follow-up: Is a passing bundle budget or a single Lighthouse result proof
of fast real-user performance? What is actually recorded in the repository?

### Round E — Practical coding and test design

The following is a standalone whiteboard exercise, inspired by the
repository's project filtering and pagination. It is intentionally simpler
than the production validator and repository. Do not add it to the live app.

**Q15. Implement a pure TypeScript function called paginateProjects.**

Given:

```ts
type ProjectItem = {
  id: number;
  title: string;
  technologies: string[];
};

type Query = {
  search: string;
  technology: "All" | "Angular" | "React";
  page: number;
  pageSize: number;
};

type Result = {
  items: ProjectItem[];
  total: number;
  totalPages: number;
};

function paginateProjects(
  projects: readonly ProjectItem[],
  query: Query,
): Result {
  // Implement this function.
}
```

Requirements:

1. Match search case-insensitively against the title or any technology;
   trim leading/trailing whitespace. An empty search matches all projects.
2. Apply the technology filter (All disables it).
3. Sort matching projects by numeric ID ascending, without mutating the input.
4. Apply 1-based pagination and return the total number of matching projects
   before slicing, plus totalPages. No matches means totalPages is zero.
5. Reject page values outside 1–1000 and pageSize outside 1–25, including
   non-integers, by throwing RangeError. Other query fields are assumed typed.
   In production, the server validates untrusted values separately.

Sample input:

```ts
const projects: ProjectItem[] = [
  { id: 3, title: "React dashboard", technologies: ["React"] },
  { id: 1, title: "Payments", technologies: ["Angular"] },
  { id: 2, title: "Runtime configuration", technologies: ["React"] },
];

const query: Query = {
  search: " react ",
  technology: "React",
  page: 1,
  pageSize: 1,
};
```

Expected output:

```ts
{
  items: [
    { id: 2, title: "Runtime configuration", technologies: ["React"] },
  ],
  total: 2,
  totalPages: 2,
}
```

**Q16. Design at least five focused tests for the function.**

Include search/technology combinations, deterministic ordering, no matches,
out-of-range positive pages, invalid bounds and input immutability. Explain
one test's setup, action and observable assertion. You may group cases in a
parameterized test.

**Q17. Explain complexity and how to move this function to a real backend.**

State the cost of filtering, sorting and returning one page. How does the
answer change if there are many projects? Describe an indexed database
query, offset versus cursor pagination, and data consistency trade-offs.
Do not claim the personal portfolio has a high-volume production dataset.

### Round F — Engineering judgment and behavioral questions

**Q18. Production deployment fails with "This is not the tsc command you are
looking for". How would you diagnose it?**

Use the real Day 19 build story if you can accurately explain your personal
actions. Check the build command, dependency installation, package location
and shared package order. Explain why a clean-clone test helps.

Follow-up: How would you make the deployment reproducible? What is the
difference between a successful build and verified production functionality?

**Q19. Tell me about a challenging feature you owned at work.**

Use an actual example such as a multiple-partial-capture workflow or
transaction browsing improvement if it is your own experience. Answer using
Situation, Task, Action, Result. Include the specific validations, backward
compatibility, API coordination, test coverage or trade-offs you owned.

Follow-up: What was difficult, what decision did you make, and how did you
know the solution worked? Do not invent impact percentages or business
outcomes.

**Q20. If this portfolio needed to support substantially more traffic and
more contributors, what would you change first, and what would you leave
alone?**

Start with requirements and measurement, then prioritize improvements.
Consider database query/index design, caching, test automation, rate-limit
strategy, deployment and monitoring. Explain when you would not introduce
microservices or a new state library.

Follow-up: What are the current limitations you would openly communicate?

---

## 4. Interviewer reference and expected reasoning

Read only after attempting the questions. These are reasoning checkpoints,
not scripts to memorize. Alternative correct, well-supported answers
deserve credit.

| Q | Strong answer should cover | Evidence to revisit |
|---|---|---|
| 1 | Professional frontend experience; personal project scope; specific ownership; honest skills depth; role relevance | [Positioning guide](resume-positioning.md) |
| 2 | React components/hooks/services; shared types plus runtime guards; Express middleware/controller/service/repository; MongoDB; user-facing failures | [Architecture](architecture.md) |
| 3 | React library and Angular framework; state/DI differences; composition; RxJS or other async options; justified trade-offs | [Frontend guide](frontend-interview-guide.md) |
| 4 | 300 ms debounce; no obsolete search call during pending interval; AbortController cleanup; active flag; snapshot tied to current request identity; retry | [Search hook](../client/src/hooks/useProjectsPage.ts), [Async hook](../client/src/hooks/useAsyncResource.ts) |
| 5 | State for rendering; reducer for transitions; ref for mutable nonrendering identifier; memo/callback for deliberate stable values/references; dependency correctness | [Contact form](../client/src/components/Contact/ContactForm.tsx), [Async hook](../client/src/hooks/useAsyncResource.ts) |
| 6 | URL values as navigation state; validation/normalization; reset page on query changes; details return carries previous search; local state separately | [Featured Work](../client/src/components/FeaturedWork/FeaturedWork.tsx), [Details](../client/src/projectDetail/ProjectDetailsContent.tsx) |
| 7 | TypeScript erased at runtime; treat JSON as untrusted; guard shape and discriminants; handle HTTP errors; avoid unsafe assertions | [Contracts](../shared/src/index.ts), [Projects API](../client/src/services/projectsApi.ts) |
| 8 | Node runtime; Express routing/middleware; nonblocking I/O versus CPU work; layering; injected repositories for tests | [App factory](../server/src/app.ts) |
| 9 | Validated bounded page/search parameters; escaped regex; deterministic ID order; offset and filtered count; deep offsets and concurrent-change limitations | [Validator](../server/src/validators/projectQueryValidator.ts), [Repository](../server/src/repositories/mongoProjectRepository.ts) |
| 10 | Same key for unchanged retry; unique index arbitrates writes; replay original ID for same values (200 after 201); 409 for conflict; not guaranteed with no key | [Contact service](../server/src/services/contactService.ts), [Mongo contact repository](../server/src/repositories/mongoContactRepository.ts), [Database indexes](../server/src/database/ensureDatabase.ts) |
| 11 | Liveness/DB-dependent readiness (503 when not ready); safe responses; retry on appropriate failures; shutdown; local isolated test DB vs Atlas; monitoring proposal | [App factory](../server/src/app.ts), [Deployment](deployment.md) |
| 12 | Mock controlled out-of-order promises and assert latest UI; API tests; true Mongo concurrent retry with one stored document; isolation; tests are not an absolute guarantee | [Application test](../client/src/App.integration.test.tsx), [Mongo integration](../server/tests/mongo/database.mongo.integration.ts) |
| 13 | Server validation/body size; headers, allowed-origin CORS, rate limiting; no auth implied; safe logs/errors; secret only on server | [App factory](../server/src/app.ts), [Security test](../server/tests/security.integration.test.ts) |
| 14 | Measure rendering/network/profiling and real metrics; lazy module and budgets; cache/debounce; free-tier cold start; historical values labeled | [Performance](performance.md), [Quality guide](quality-interview-guide.md) |
| 15 | Correct conditions; trim and case-insensitive literal match; bounds; immutable stable ordering; metadata before slice | Reference implementation below |
| 16 | Tests assert data and metadata; combined filters; empty/out-of-range; invalid bounds; input unmodified | Reference test plan below |
| 17 | Filtering plus sorting complexity, output and memory; bounded data; indexed query; cursor trade-offs; no invented scale claims | [Mongo repository](../server/src/repositories/mongoProjectRepository.ts) |
| 18 | Identify actual build dependency/compiler availability and working directory; install before shared build; clean-clone reproducibility; production checks | [Deployment](deployment.md), [STAR guide](project-challenges.md) |
| 19 | Real context and individual action; specific decisions; testing/collaboration evidence; honest result and follow-up | [STAR guide](project-challenges.md) |
| 20 | Requirements first; measure; prioritize evidence-backed improvements; acknowledge cost/complexity; explicitly identify current limitations | [Project summary](project-summary.md), [Architecture](architecture.md) |

### Q15 — Reference solution

The exercise's validation is deliberately separate from the production
request parser. Accept equivalent correct implementations.

```ts
function paginateProjects(
  projects: readonly ProjectItem[],
  query: Query,
): Result {
  const { page, pageSize, technology } = query;

  if (
    !Number.isInteger(page) || page < 1 || page > 1000 ||
    !Number.isInteger(pageSize) || pageSize < 1 || pageSize > 25
  ) {
    throw new RangeError("Invalid pagination parameters");
  }

  const search = query.search.trim().toLowerCase();

  const matches = projects
    .filter((project) => {
      const technologyMatch =
        technology === "All" ||
        project.technologies.includes(technology);

      const searchMatch =
        search === "" ||
        project.title.toLowerCase().includes(search) ||
        project.technologies.some((value) =>
          value.toLowerCase().includes(search),
        );

      return technologyMatch && searchMatch;
    })
    .sort((a, b) => a.id - b.id);

  const total = matches.length;
  const offset = (page - 1) * pageSize;

  return {
    items: matches.slice(offset, offset + pageSize),
    total,
    totalPages: Math.ceil(total / pageSize),
  };
}
```

The filter creates a new array, so sorting it does not mutate the original
array. The result still shares project objects; it is not a deep clone.
This function is read-only with respect to those objects.

### Q16 — Test plan

| Case | Expected result |
|---|---|
| Sample search " react ", size 1, page 1 | ID 2, total 2, totalPages 2 |
| Same search, page 2 | ID 3, total 2, totalPages 2 |
| Search "Payments" with technology React | No items, total 0, totalPages 0 |
| Empty search with All, page 1, size 25 | IDs 1, 2, 3, total 3, totalPages 1 |
| React search, page 10, size 1 | Empty page, total 2, totalPages 2 |
| Page 0, 1001, fraction; size 0, 26, NaN | RangeError for each |
| Original array after the call | Same order (3, 1, 2) and values |

These are expected results from the stated exercise, not newly executed
tests or production measurements.

### Q17 — Complexity discussion

With n projects and m matches, scanning costs O(n) under a bounded
per-project text/technology length assumption; substring scanning also
depends on string length. Sorting costs typically O(m log m), and slicing
returns up to pageSize results. Additional array memory is O(m) plus the
returned page (engine-dependent sorting workspace not counted separately).

At scale, avoid loading the entire collection simply to return one page.
The actual Mongo repository filters in the database, sorts by ID, applies
skip/limit and counts matching documents. Deep offsets can be expensive,
count and page queries can observe changing data, and broad case-insensitive
substring regex searches may not benefit from ordinary indexes. Consider
cursor pagination, indexed query patterns or search infrastructure only
after confirming the requirements and measuring query behavior.

## 5. Evaluation method

Score each question from 0 to 5:

| Points | Standard |
|---:|---|
| 0 | No answer, materially incorrect or fabricated |
| 1 | Recognizes keywords but cannot explain the mechanism |
| 2 | Partially correct with major missing steps or unsupported claims |
| 3 | Correct core answer with limited trade-off/test detail |
| 4 | Correct, concrete explanation including a trade-off or verification |
| 5 | Correct, concise, source-grounded reasoning that handles the follow-up and states boundaries |

Apply the same scale to coding, test design and complexity. For behavioral
answers evaluate ownership, specificity, honesty and actual results rather
than whether the example matches a memorized answer.

These are **practice thresholds**, not employer hiring standards:

- 85–100: strong rehearsal; focus on remaining weak points.
- 70–84: reasonable foundation; target answers below 3 and repeat.
- 55–69: substantial gaps; revisit weak rounds before repeating.
- 0–54: rebuild core explanations and practice smaller rounds.

Do not treat an unattempted question as evidence of mastery. Do not invent
a score. If fewer than 20 questions have been assessed, record partial
points along with the maximum possible for those answered.

## 6. Blank interview record

Date:
Target role:
Attempt number:
Duration:
Interviewer / self-assessed:

| Round | Individual scores (0–5 each) | Total | Notes |
|---|---|---:|---|
| A (Q1–2) | —, — | — / 10 | |
| B (Q3–7) | —, —, —, —, — | — / 25 | |
| C (Q8–11) | —, —, —, — | — / 20 | |
| D (Q12–14) | —, —, — | — / 15 | |
| E (Q15–17) | —, —, — | — / 15 | |
| F (Q18–20) | —, —, — | — / 15 | |
| Total | Questions assessed: — / 20 | — / 100 | |

Three strongest areas:
1.
2.
3.

Three improvement areas (include question number and why):
1.
2.
3.

Coding result (record only after trying):
- Implemented:
- Edge cases:
- Tested:
- Complexity explanation:

Second-attempt questions:
- 
- 

Follow-up action and evidence:

Do not commit confidential employer examples, personal interview scores or
private reviewer feedback to a public repository unless you explicitly want
that information shared. Keep individual assessment notes locally.

## 7. Evidence and accuracy boundary

- The current project summary records 33 reported manual production checks.
  This is not a fresh automated end-to-end suite or independent security audit.
- Historical tests reported in [progress](PROJECT_PROGRESS.md) and build
  measurements in [performance](performance.md) are not current release
  numbers; final coverage and Lighthouse results remain unrecorded.
- Current source and tests were inspected to write the questions; no test
  suite was executed, and no live system or Atlas records were changed.
- The candidate's interview performance cannot be verified until actual
  answers are evaluated.
- The coding solution is practice material and is not a new application
  feature.

## 8. Synchronize and complete Step 9

From a clean working tree in PowerShell:

```powershell
git status
git pull --ff-only origin master
git log -1 --oneline
code docs/mock-interview.md
```

- [ ] Guide synchronized locally.
- [ ] Timed mock interview attempted.
- [ ] All 20 questions answered and assessed.
- [ ] TypeScript exercise attempted before viewing the reference solution.
- [ ] Weak answers and edge cases reviewed.
- [ ] Second attempt completed for weak questions.
- [ ] Honest experience boundaries and project evidence maintained.

Completion requires actual practice and assessment, not merely reading or
marking a checklist. Next: Day 20 Step 10 — Final Project Completion.
