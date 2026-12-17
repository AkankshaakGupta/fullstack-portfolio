# Akanksha Gupta — Developer Portfolio

A full-stack developer portfolio built using React,
TypeScript, Express and MongoDB.

The application demonstrates reusable frontend
architecture, asynchronous resource management,
accessible user interactions, REST API integration,
database persistence and automated testing.

## Core Features

- Responsive portfolio interface.
- Searchable and filterable project collection.
- URL-based filter state.
- Dynamic project details.
- Contact form with server-side validation.
- MongoDB persistence.
- Light, dark and system theme preferences.
- Request cancellation and retry handling.
- Route-level rendering error recovery.
- Accessible navigation and form feedback.

## Technology Stack

Frontend:
React, TypeScript, Vite, React Router and CSS.

Backend:
Node.js, Express, TypeScript and MongoDB.

Testing:
Vitest, React Testing Library, user-event,
jest-dom and Supertest.

Architecture:
Shared API contracts, service and repository
layers, reusable components and custom hooks.

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

## Development Environment

- Node.js: v26.14.0
- npm: 11.21.3
- MongoDB: Project-local Community Server
- MongoDB Shell: Project-local mongosh

Node.js and npm are installed globally.
No portable Node.js activation is required.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from "eslint-plugin-react-x";
import reactDom from "eslint-plugin-react-dom";

export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs["recommended-typescript"],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```

## Testing & Quality Assurance

The portfolio includes automated frontend and backend tests using Vitest, React Testing Library, jsdom and Supertest.

### Testing Strategy

- Unit testing for validation utilities, reducers and backend business logic.
- Component testing for reusable UI components and accessibility attributes.
- Frontend integration testing for contact form workflows, API services and custom hooks.
- Backend integration testing for REST API contracts, middleware and error handling.
- Filesystem integration testing using isolated temporary directories.
- Regression testing for asynchronous operations, request cancellation, retry mechanisms and concurrent persistence.

### Running Tests

Run the following commands independently from the `client` or `server` directory:

```bash
npm test
npm run test:watch
npm run test:coverage
npm run check
```

### Code Coverage

Coverage is collected using the Vitest V8 provider and includes statement, branch, function and line coverage.

HTML and JSON summary reports are generated inside each application's `coverage/` directory.

### Test Isolation

External API behavior is simulated through controlled mocks. Backend persistence tests use isolated temporary directories, ensuring automated tests do not modify normal application storage.

The application factory supports dependency injection, allowing backend integration tests to exercise successful and failed persistence scenarios without modifying production business logic.

### Current Limitations

Automated browser-based end-to-end testing, production load testing and production security assessment remain separate areas for improvement.

## React Performance & Architecture

The application follows a measurement-driven approach to React performance optimization, prioritizing correctness, maintainability and user experience.

### Architecture and Optimization

- Localized state ownership to limit unnecessary rendering.
- Pure, reusable project filtering logic with independently testable inputs and outputs.
- Evaluation of component memoization, derived-value caching and stable callback references.
- Context provider performance review and CSS-variable-based theming.
- Route-level code splitting using React.lazy and dynamic imports.
- Scoped Suspense loading boundaries.
- Route-level error recovery for component rendering and lazy-loading failures.
- Independent API loading, validation and error-handling mechanisms.

### Performance Evaluation

React DevTools Profiler and Vite production build reports are used to evaluate rendering behavior and JavaScript bundle composition.

Manual memoization and concurrent rendering techniques are applied only where appropriate for the application's requirements.

### Known Limitations and Future Improvements

- Expand application-level integration testing for project discovery, navigation and theme persistence.
- Add automated Suspense and Error Boundary tests.
- Improve frontend statement, branch, function and line coverage.
- Introduce browser-based end-to-end testing.
- Record reproducible performance benchmarks.
- Complete production security and deployment-readiness assessments.

## Advanced TypeScript & Application Architecture

The application uses a modular full-stack TypeScript architecture with clear separation between presentation, state management, API communication, business logic and persistence.

### Shared API Contracts

A framework-independent local package, `@portfolio/contracts`, provides shared project models, contact request and response DTOs, structured response types and validation constraints.

Both the React frontend and Express backend consume these contracts while maintaining independent runtime validation.

### Type Safety

- Strict TypeScript compiler configuration and type-safety auditing.
- Generic utilities and strongly typed component contracts.
- Utility and mapped types for reusable data models.
- Discriminated unions for asynchronous and form submission states.
- Exhaustive reducer action handling.
- Runtime type guards for untrusted API responses.
- Structured API errors and feature-specific error interpretation.

### Frontend Architecture

- Reusable and accessible UI components.
- Component composition and native HTML prop inheritance.
- Controlled contact form with reducer-based state management.
- Reusable asynchronous resource handling.
- Request cancellation and stale-response protection.
- Route-level lazy loading with Suspense and error recovery.
- Separate API services, custom hooks and pure utility functions.

### Backend Architecture

- Modular Express application factory.
- Independent routes, controllers, services and validators.
- Asynchronous repository-based contact persistence.
- Server-side request validation using shared constraints.
- Safe public error responses that avoid exposing internal implementation details.

### Development Workflow

Install the root, client and server dependencies before building the shared contracts package.

```bash
npm ci
npm --prefix client ci
npm --prefix server ci
npm run build:shared
npm run dev
```

Rebuild the shared package whenever its source contracts or runtime configuration change.

### Quality Assurance

Run the complete configured quality checks:

```bash
npm run check:all
```

Generate frontend and backend coverage reports:

```bash
npm run coverage:all
```

The project uses TypeScript, ESLint, Vitest, React Testing Library and Supertest to support compiler validation, component testing, service testing and backend integration testing.

### Known Limitations and Future Improvements

- Complete deferred application integration and Error Boundary tests.
- Expand browser-based end-to-end testing.
- Replace development-oriented JSON persistence with a production-appropriate database.
- Implement production security controls and request rate limiting.
- Establish reproducible performance benchmarks.
- Verify clean-install and deployment workflows.
- Introduce automated CI/CD quality gates.

## Backend & Database Architecture

The application uses a layered Express backend with
MongoDB persistence and shared TypeScript API contracts.

### Database Collections

- `projects`: Portfolio project information.
- `contact_submissions`: Contact form submissions.

Database access is abstracted through repository
interfaces. The application injects MongoDB repositories
at startup, while ordinary automated tests can use
mocked, in-memory, or file-based repositories.

### Prerequisites

- Compatible Node.js and npm installations
- MongoDB Community Server
- MongoDB Shell (mongosh)
- Windows PowerShell for the local database scripts

Node.js and npm are installed globally.

MongoDB binaries are configured locally under:

- `tools/mongodb/`
- `tools/mongosh/`

MongoDB data is stored in `.local/mongodb/data/`.

The local database listens on `127.0.0.1:27018`.

### Environment Configuration

Create `server/.env` using `server/.env.example`
as a template.

MONGODB_URI=mongodb://127.0.0.1:27018
MONGODB_DATABASE=portfolio_db

The actual environment file must not be committed.

### Database Initialization

Start MongoDB in a dedicated terminal:

    npm.cmd run db:start

In a second terminal, prepare the database:

    npm.cmd run db:prepare

Populate the project dataset:

    npm.cmd run db:seed

The preparation command configures schema validators
and unique indexes.

The seed command uses stable project IDs and upserts
to avoid duplicate records during repeated execution.

### Run the Application

Install the required dependencies and configure the local database environment before starting the application.

Compile shared contracts:

```powershell
npm.cmd run build:shared
```

Start MongoDB, Express and React in separate terminals.

**Terminal 1 — MongoDB**

```powershell
npm.cmd run db:start
```

**Terminal 2 — Express**

```powershell
npm.cmd --prefix server run dev
```

**Terminal 3 — React**

```powershell
npm.cmd run dev
```

- Frontend: http://localhost:5173
- Backend: http://127.0.0.1:4000
- MongoDB: 127.0.0.1:27018

The frontend uses the Vite development proxy to access relative API endpoints.

### Quality Checks

Run ordinary checks:

    npm.cmd run check:all

Run real MongoDB integration tests:

    npm.cmd run test:mongo

MongoDB must be running for the integration tests.

Integration tests use uniquely named temporary
databases and guarded cleanup. They do not use
the development portfolio database.

Generate ordinary coverage reports:

    npm.cmd run coverage:all

### Current Limitations

- Local development database without authentication.
- Windows-specific database startup scripts.
- Existing JSON contact data is not migrated automatically.
- Production database deployment and security are pending.

Use fictional contact data during local development.

## React Performance & Architecture

The application follows a measurement-driven approach to performance optimization, prioritizing correctness, maintainability, accessibility and user experience.

### Rendering Optimization

- Localized component state ownership.
- Stable references for static homepage data.
- Targeted component memoization using React.memo.
- Memoized theme context values.
- Stable resource retry callbacks.
- Pure, reusable project filtering logic.

### Loading and Application Resilience

- Route-level code splitting through React.lazy and dynamic imports.
- Lightweight eager route shells that preserve accessibility during asynchronous loading.
- Scoped Suspense boundaries with accessible loading feedback.
- Dedicated recovery for component rendering failures and rejected lazy imports.
- Independent API loading, validation, cancellation and retry mechanisms.

### Network Efficiency

- Browser-managed HTTP caching for successful project retrieval.
- Private cache freshness period of 60 seconds.
- ETag-based conditional requests and HTTP 304 responses.
- Non-cacheable project error responses.
- Client-side filtering without additional project-list requests.

### Production Bundle Analysis

A dependency-free Node.js analyzer uses the Vite build manifest to identify initial and deferred JavaScript dependencies, measure generated assets and estimate gzip-compressed sizes.

Run bundle analysis:

```bash
npm --prefix client run build:analyze
```

### Performance Budgets

| Measurement                         |  Budget |
| ----------------------------------- | ------: |
| Initial JavaScript — raw            | 320 KiB |
| Initial JavaScript — estimated gzip | 100 KiB |
| Initial CSS — estimated gzip        |   6 KiB |

Project details must remain outside the initial static dependency graph.

Run automated performance verification:

```bash
npm --prefix client run check:performance
```

The performance quality gate returns a nonzero exit code when a configured budget or deferred-loading requirement is violated.

Detailed implementation decisions, benchmark results and limitations are documented in [docs/performance.md](docs/performance.md).


## Current Limitations and Future Improvements

- Free-tier backend cold-start latency.
- Free-tier hosting and database resource limits.
- Automated real-browser end-to-end testing.
- Production load and stress testing.
- Production monitoring and alerting.
- Real-user Core Web Vitals monitoring.
- Distributed rate limiting for multi-instance
  deployments.
- Cross-platform local MongoDB setup.
- Optional migration of legacy JSON contact data.

The application is deployed as a full-stack
professional portfolio with verified production
functionality.

The deployment verification does not represent
a comprehensive security audit or high-traffic
production capacity assessment.



## Live Application

**Production Portfolio:**

[View Live Portfolio](https://akanksha-gupta-portfolio-1.onrender.com/)

The application is deployed using Render for
frontend and backend hosting, with MongoDB Atlas
providing persistent database storage.

The backend uses a free hosting tier and may
require additional startup time after inactivity.



## Production Architecture

```mermaid
flowchart LR
    U[Browser] --> F[React Frontend - Render]
    F --> B[Express API - Render]
    B --> D[MongoDB Atlas]
    S[Shared TypeScript Contracts] -.-> F
    S -.-> B
```

### Deployment Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB Atlas |
| Frontend hosting | Render Static Site |
| Backend hosting | Render Web Service |
| API contracts | Shared TypeScript package |
| Version control | Git and GitHub |



## Quality Assurance

The application includes frontend unit and
integration tests, backend unit and integration
tests, MongoDB integration tests and security
regression tests.

### Run Quality Checks

From the repository root:

```bash
npm run check:all
npm run check:release
npm run coverage:all
npm run test:security
npm run test:mongo
npm --prefix client run check:performance
```

MongoDB must be running locally for the database
integration tests.

### Production Verification

- Production API integration: 9 checks passed.
- Security, HTTPS and SEO: 12 checks passed.
- End-to-end production verification: 12 checks passed.

Detailed deployment information is available in
[Deployment Documentation](docs/deployment.md).

Performance implementation and benchmarks are
available in
[Performance Documentation](docs/performance.md).
