# React and Advanced Frontend Interview Revision

Day 20 — Step 3

Source audited: `0fd0daffaaa94e109bac576e3322766535f14d2c` (`master`).

This guide connects React and TypeScript concepts to the portfolio implementation.
Study the linked files, explain the decisions in your own words, and distinguish
implemented behavior from possible future improvements.

- [Architecture walkthrough](architecture.md)
- [Project summary](project-summary.md)
- [Performance documentation](performance.md)

## 1. Components, props, state, and rendering

**Read:** [ProjectCard](../client/src/components/ProjectCard/ProjectCard.tsx),
[Button](../client/src/components/ui/Button/Button.tsx), and
[Input](../client/src/components/ui/Input/Input.tsx).

- Components describe UI as a function of props and state.
- Props are input data supplied by the parent. The ProjectCard receives a
  typed Project object.
- State belongs to the component that owns the interaction. Every card owns
  its own disclosure state; expanding one card does not expand the others.
- A functional state update derives the next value from the previous state:
  the card toggles its state using `setShowDetails(previous => !previous)`.
- Use stable application IDs as list keys; the FeaturedWork component maps
  projects to ProjectCard with each project's ID. React uses keys to preserve
  identity during reconciliation, not to validate data.
- A component render calculates what the UI should look like. React commits
  the needed DOM changes; a render does not imply that every DOM node changes.

The shared Button extends the native button props with typed variants and
sizes. It defaults to type=button to avoid unintentionally submitting a form.
Input composes native input props, label, hint and error feedback rather than
reimplementing browser input semantics.

**Interview answer:** I keep interaction state local where possible, pass typed
data through props, and compose reusable components around native controls.
This makes components reusable and independently testable.

## 2. Hook selection and state ownership

| Hook / API | Actual project usage | Reason |
|---|---|---|
| useState | ProjectCard, search debounce, theme preference | Local state and state transitions |
| useReducer | ContactForm and contactFormReducer | Related state transitions and form lifecycle |
| useEffect | Fetching, timers, DOM focus, theme synchronization | Synchronizing with external systems; cleanup |
| useRef | ContactForm, RouteFocus | Preserve mutable request/focus information without triggering rendering |
| useMemo | ThemeProvider, useAsyncResource | Cache a derived context value or request identity across appropriate renders |
| useCallback | useProjectsPage, useAsyncResource | Stable loader/retry references with correct dependencies |
| useId | Input, ProjectCard | Associate accessible control and description/disclosure IDs |
| useContext | useTheme in themeContext.ts | Access the application-wide theme preference |
| useSyncExternalStore | useSystemTheme | Subscribe to the browser's system theme preference |

Relevant source:

- [ContactForm](../client/src/components/Contact/ContactForm.tsx)
- [ThemeProvider](../client/src/components/context/ThemeProvider.tsx)
- [themeContext](../client/src/components/context/themeContext.ts)
- [useSystemTheme](../client/src/hooks/useSystemTheme.ts)
- [useProjectsPage](../client/src/hooks/useProjectsPage.ts)
- [useAsyncResource](../client/src/hooks/useAsyncResource.ts)

Hooks run at the top level of components or custom hooks, not conditionally.
Dependency arrays describe which reactive values an effect or memo reads.
Skipping a dependency merely to suppress an unnecessary render can cause stale
closures or outdated results.

**State ownership decision:** The portfolio does not use Redux. Project browsing
state is represented in the URL, form state is local to its feature, and theme
preference is shared through context.

## 3. Controlled forms, useReducer and refs

**Read:** [contactFormReducer](../client/src/reducers/contactFormReducer.ts),
[ContactForm](../client/src/components/Contact/ContactForm.tsx), and
[contactValidation](../client/src/utils/contactValidation.ts).

The name, email and message fields are controlled: their values come from React
state and onChange dispatches updates. The reducer handles field changes,
touched state, submit attempts, submission start, successful/failed submission,
and reset.

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Submitting: Valid submit
    Submitting --> Success: Confirmed successful response
    Submitting --> Error: Failure or server rejection
    Error --> Idle: Edit or reset
    Error --> Submitting: Retry valid values
    Success --> Idle: Reset or edit
```

This is a simplified state diagram; the reducer also preserves independent
server validation errors and refuses certain edits while submitting.

Validation is derived from current field values instead of storing duplicate
client validation state. Touched fields and submit attempts determine when
errors appear. The reducer preserves values on an unsuccessful submission and
clears them on successful submission while keeping the reference ID visible.

A ref stores the current AbortController and acts as an immediate request lock.
This matters because dispatching a state update does not instantly change the
state variable captured by the current event handler. Disabling the button and
using a ref complement each other.

An idempotency key is also kept in a ref so an ambiguous request can be retried
with the same key if the form is unchanged; the backend enforces keyed
uniqueness. The client alone cannot guarantee that a cancelled or timed-out
request did not reach the database.

## 4. Effects, cancellation, races and retry

**Read:** [useAsyncResource](../client/src/hooks/useAsyncResource.ts),
[useProjectsPage](../client/src/hooks/useProjectsPage.ts), and
[useProject](../client/src/hooks/useProject.ts).

### Why a race occurs

If search A starts and search B starts shortly after it, A may finish after B.
Without protection, the older A result could overwrite the relevant B result.

```mermaid
sequenceDiagram
    participant U as Visitor
    participant H as React hook
    participant A as API
    U->>H: Search A
    H->>A: Request A
    U->>H: Search B
    H->>H: Cleanup / invalidate request A
    H->>A: Request B
    A-->>H: Response B
    H-->>U: Display B
    Note over H,A: Late A results are ignored if received
```

The generic resource hook creates a request identity from the loader and retry
attempt, creates an AbortController for the effect, and aborts during cleanup.
It sets an active flag to false on cleanup and does not accept a response from
an inactive or aborted effect. The visible state also checks that the snapshot
belongs to the current request.

The project detail hook is separate: it explicitly handles invalid ID (400) and
not-found (404) as non-retryable states, and aborts a previous fetch on dependency
change or unmount.

The search hook uses a 300 ms debounce timer. Cleanup removes the previous timer,
and the hook waits while a more recent search value is pending. Debouncing reduces
requests during typing; cancellation prevents obsolete work/results.

The root uses StrictMode. Development-only checks can re-run renders and effect
setup/cleanup to expose accidental side effects and cleanup errors. Do not remove
StrictMode just to hide duplicate development requests, or claim that production
always runs effects twice.

## 5. Routing and URL state

**Read:** [AppRoutes](../client/src/AppRoutes.tsx),
[FeaturedWork](../client/src/components/FeaturedWork/FeaturedWork.tsx),
[projectPageQuery](../client/src/utils/projectPageQuery.ts),
[ProjectCard](../client/src/components/ProjectCard/ProjectCard.tsx), and
[ProjectDetailsContent](../client/src/projectDetail/ProjectDetailsContent.tsx).

- BrowserRouter provides client-side navigation.
- Routes handle the homepage, `/projects/:id`, and a fallback for unknown paths.
- Search parameters encode search, selected technology, page and page size.
- Typing replaces the current history entry rather than adding one per keystroke.
- Filter and page-size changes reset the current page.
- The project link carries the portfolio search string so returning from a
  project detail can restore the previous query.
- Direct detail URL navigation is supported independently of visiting the homepage.

URL state is shareable and survives a reload. It must be validated and
normalised; URL parameters are not trusted typed objects.

A static host must serve the SPA entry document for valid client-side routes.
Handle API routing separately so requests to /api receive JSON rather than the
SPA HTML document.

## 6. Context, system theme and CSS

**Read:** [ThemeProvider](../client/src/components/context/ThemeProvider.tsx),
[useSystemTheme](../client/src/hooks/useSystemTheme.ts), and
[index.css](../client/src/index.css).

Theme preference supports light, dark and system modes. localStorage persists
the selected preference; failures to access storage are tolerated. The browser
media query provides the system preference using useSyncExternalStore, with
subscription cleanup on unmount. The provider synchronizes the resolved theme
to the document element. Memoizing the context value helps maintain a stable
reference when the relevant values have not changed.

CSS Modules scope component classes where used (for example Button and Input).
Global styles and theme tokens serve shared presentation needs.

**Trade-off:** Context is useful for low-frequency shared preferences, but not
every feature belongs in a context. Context consumers update when the provider
value changes. A memoized child may still render because its local state or
consumed context changes.

## 7. Performance, React.memo, useMemo and useCallback

**Read:** [ProjectCard](../client/src/components/ProjectCard/ProjectCard.tsx),
[useProjectsPage](../client/src/hooks/useProjectsPage.ts),
[ThemeProvider](../client/src/components/context/ThemeProvider.tsx), and
[performance measurements](performance.md).

| Tool | Purpose | Important caveat |
|---|---|---|
| React.memo | Skip some renders when props are unchanged | Does not block local state or context updates; new object references can defeat shallow comparison |
| useMemo | Reuse a computed value across renders | Optimization, not a guarantee or replacement for correct state ownership |
| useCallback | Reuse a function reference across renders | Does not stop the component from rendering |
| Debouncing | Wait before loading a changing search term | Adds a short delay and does not itself solve races |
| Server-side pagination | Limit data transferred and rendered | Offset/count and broad search can become costly at scale |
| Lazy loading | Defer code until needed | Requires loading and failure states |

ProjectCard is wrapped in memo. That does not guarantee a cache hit when
a fresh API response supplies new object references, nor does it prove a
measured performance gain. The data set is small. Profile first, optimize
observed bottlenecks, and report actual measurements.

The client defines a performance budget command:

```powershell
npm.cmd --prefix client run check:performance
```

The configured budget verifies a production bundle and deferred-loading
requirement. It does not by itself measure field performance or runtime latency.

## 8. Code splitting, Suspense and error boundaries

**Read:** [ProjectDetailsPage](../client/src/projectDetail/ProjectDetailsPage.tsx)
and [RouteErrorBoundary](../client/src/components/ui/RouteErrorBoundary/RouteErrorBoundary.tsx).

The details page eagerly renders an accessible main shell and lazily loads its
content through a dynamic import. Suspense displays fallback UI during the
module load. The feature's data-loading hook separately manages loading/error
states for its fetch.

| Concern | Implemented approach |
|---|---|
| Lazy module loading | React.lazy and dynamic import |
| Loading the lazy module | Suspense fallback |
| Rendering error | Class-based route error boundary |
| Failed module import | LazyModuleLoadError and full-page reload option |
| HTTP/network failure | Feature resource state and retry handling |

Error boundaries do not automatically catch ordinary asynchronous API
failures, event handler errors, or all possible exceptions. React caches lazy
loader outcomes; resetting an error boundary is not guaranteed to download a
failed chunk again. The application offers a full reload for module failures
rather than presenting ordinary render-retry as a guaranteed recovery.

## 9. TypeScript and safe API boundaries

**Read:** [shared contracts](../shared/src/index.ts),
[apiGuards](../client/src/utils/apiGuards.ts), and
[projectsApi](../client/src/services/projectsApi.ts).

The portfolio uses typed props, discriminated unions, utility types, generic
hooks and runtime type predicates.

An illustrative simplified resource type (not a new source change):

```typescript
type Resource<T> =
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: unknown };
```

Checking the status discriminant narrows the type; success data is only
available in the success state. This avoids contradictory loading/error/data
booleans and makes consumers easier to reason about.

The API service deliberately treats decoded JSON as unknown before applying
type predicates. Type assertions alone do not validate API responses.

Compiler configuration caveat: the inspected
[tsconfig.app.json](../client/tsconfig.app.json) enables several lint-oriented
compiler checks, but does not explicitly enable strict. The root client
[tsconfig.json](../client/tsconfig.json) contains project references, not an
inherited strict configuration. Do not present the frontend as proven
strict-mode TypeScript based on this audit. React StrictMode is a separate
runtime/development construct. Enabling compiler strictness would require
its own type-check and regression review, outside this revision step.

## 10. Accessibility, responsiveness and testing

The application uses semantic headings, links, buttons, field labels,
accessible disclosure state, status/alert feedback, focus handling after
navigation, and reduced-motion styles.

Examples:

- Input uses useId when no explicit ID is supplied and associates a label,
  hint and error via native labels and aria-describedby.
- ProjectCard uses aria-expanded, aria-controls and hidden for its disclosure.
- RouteFocus focuses main content when the pathname changes, not on every
  query-parameter change.
- ContactForm moves focus to relevant fields or confirmation and reports
  accessible validation feedback.

A passing Lighthouse score is useful evidence but does not replace keyboard,
screen-reader and visual contrast checks.

### Implemented tests to review

| Test source | What it demonstrates |
|---|---|
| [ProjectCard.test.tsx](../client/src/components/ProjectCard/ProjectCard.test.tsx) | Rendering, keyboard activation, independent disclosure state |
| [ContactForm.test.tsx](../client/src/components/Contact/ContactForm.test.tsx) | Validation, successful flow, pending requests, recovery, idempotency key changes |
| [contactFormReducer.test.ts](../client/src/reducers/contactFormReducer.test.ts) | Pure state transition tests |
| [RouteErrorBoundary.test.tsx](../client/src/components/ui/RouteErrorBoundary/RouteErrorBoundary.test.tsx) | Render and recovery behavior |
| [App.integration.test.tsx](../client/src/App.integration.test.tsx) | Application navigation, loading, error recovery, filtering and contact flow |

Practice explaining a test by identifying its arrange, act and assert stages.
Prefer observable user behavior to assertions about private implementation
details. These are Vitest and React Testing Library tests, not evidence of a
complete real-browser automation suite. This revision step did not rerun them.

## 11. React and Angular comparison (interview preparation)

The portfolio uses React. Your Angular/RxJS experience offers useful analogies,
but do not imply that these tools behave identically.

| Familiar Angular concept | Closest concept in this project | Distinction |
|---|---|---|
| Component inputs | React props | Props enter a function as input; template binding semantics differ |
| Reactive Forms | Controlled inputs + useReducer | State updates/validation are implemented explicitly rather than using Angular FormControl/FormGroup |
| Services | API modules and custom hooks | Modules hold request functions; hooks compose UI-aware behavior, not Angular DI services |
| Router query parameters | useSearchParams | URL state is read and updated through React Router |
| RxJS switchMap | AbortController + latest-request guard | Both can support latest-result behavior; Promise cancellation logic is not an Observable operator |
| Angular dependency injection | Props, imports, context and backend factories | Context is not a general equivalent of Angular's hierarchical injector |
| OnPush change detection | React.memo and state localization | Similar goal of reducing unnecessary work; different rendering and change detection mechanisms |

A credible transition explanation: My Angular background gave me experience
with reusable enterprise UI, TypeScript, routing and asynchronous data. In React
I rebuilt similar concerns using function components, hooks, reducer-based state,
context and cancellation-aware fetch workflows rather than recreating Angular
with React APIs.

## 12. Interview practice questions and answers

1. **What triggers a React component render?** A state update, a parent render
   or a relevant context update can cause a render. React.memo may skip some
   props-driven renders; rendering does not imply a DOM mutation.
2. **Why a functional setState update?** It derives the next state from React's
   queued previous state, avoiding dependency on a captured old value.
3. **When useReducer rather than useState?** When related state transitions
   benefit from centralised rules. The contact reducer is a concrete example.
4. **Does changing a ref trigger a render?** No. The active request lock is a
   ref because it needs immediate mutable access, not visible UI state.
5. **Why clean up effects?** Timers/subscriptions/requests may otherwise
   outlive the relevant dependencies or component.
6. **Debounce vs cancellation?** Debounce waits before starting work;
   cancellation attempts to stop obsolete work and guards prevent stale results.
7. **Why put search in URL state?** It enables shareable/restorable filters and
   navigation history without duplicating state.
8. **What happens if a search API returns unexpected JSON?** The API layer
   rejects it after runtime validation and the resource hook exposes an error
   state.
9. **React.memo vs useMemo vs useCallback?** Memo wraps components,
   useMemo caches computed values, and useCallback caches functions.
10. **Suspense vs error boundary?** Suspense handles pending supported resources;
    error boundaries handle descendant rendering failures. API errors in the
    project are handled separately.
11. **Why avoid claiming that cancellation prevents duplicate writes?**
    Aborting the client request cannot prove the server did not already write.
    The key-based MongoDB uniqueness mechanism addresses that separate problem.
12. **How did you test accessibility?** Explain labelled inputs, disclosure
    semantics, focus and live feedback; show user-event tests and documented
    manual checks without claiming a complete independent audit.

## 13. Practical revision exercise (no new application code)

- Open a project card and toggle its details using keyboard controls. Explain
  local state, functional updates, stable IDs and disclosure semantics.
- Search projects quickly and inspect the URL and Network panel. Explain
  debounce, cancellation, page reset and response validation.
- Open a detail route and inspect its loading behavior; explain lazy imports,
  Suspense, HTTP error handling and route boundaries.
- Trace the contact reducer from idle to submitting to success/error in source.
  Do not submit real personal data just for the exercise.
- Identify three existing tests and explain their assertions.
- Explain which React patterns replaced familiar Angular patterns, and which
  are not equivalent.

### Completion criteria

The guide is a revision aid. Step 3 is complete when the learner has reviewed
the source-linked concepts, answered the questions in their own words, and
practised the browser/source exercises. No implementation changes, new
dependencies or new benchmark claims are necessary.
