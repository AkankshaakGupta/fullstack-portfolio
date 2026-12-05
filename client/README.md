# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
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
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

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
