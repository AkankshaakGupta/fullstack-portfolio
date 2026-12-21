import type {
  Project,
  ProjectPageQuery,
  ProjectPageResponse,
} from "./index.js";

export const PORTFOLIO_PROJECTS: readonly Project[] = [
  {
    id: 1,
    title: "Multiple Partial Capture",
    context: "Verifone · Production",
    facts: {
      company: "Verifone",
      role: "Frontend owner",
      status: "In production",
    },
    description:
      "Payment feature at Verifone that lets merchants capture one card authorization in 2–99 sequential steps. Started as one customer’s request and shipped as a platform feature merchants can switch on or off.",
    problem:
      "The payment workflow allowed only one full capture per authorization, which didn’t fit merchants who fulfil orders in stages. One customer needed to capture payments progressively, so we built it as a platform feature rather than a one-off. The frontend had to handle sequential captures, remaining-balance checks, duplicate submissions and transaction-state sync without breaking the full-capture flow.",
    role: "Owned the frontend end to end, from requirement analysis and technical discussions through development, testing and production release, working with Product Management, UX, Backend and Architecture.",
    metrics: [
      { value: "2–99", label: "captures per authorization" },
      { value: "4", label: "payment actions: capture, void, refund, reversal" },
      {
        value: "90%+",
        label: "module unit test coverage",
      },
    ],
    technologies: [
      "Angular",
      "TypeScript",
      "RxJS",
      "Jest",
      "Reactive Forms",
      "REST APIs",
    ],
    diagram: {
      src: "/images/capture-flow.webp",
      alt: "Multiple Partial Capture flow with fictional amounts: $1,000 authorized, capture 1 of $400 leaves $600 remaining, capture 2 of $350 leaves $250 remaining, and a final capture of $250 leaves $0 remaining.",
      caption:
        "Illustrative example with fictional amounts. Select the diagram to open it full size.",
    },
    highlights: [
      "Owned frontend delivery from requirement analysis through production release.",
      "Built the capture workflow with Angular Reactive Forms (FormArray), supporting 2–99 sequential captures per authorization.",
      "Validated every amount against the remaining authorized balance, blocking zero, negative and excess captures, and handled the final capture.",
      "Prevented duplicate submissions by guarding in-flight requests and disabling completed capture rows.",
      "Integrated capture, void, refund and reversal REST APIs, agreeing request and response contracts, transaction states and error handling with backend engineers.",
      "Shared transaction state across components through RxJS services, kept in sync with backend transaction event logs.",
      "Made the feature switchable per merchant through environment-based feature flags, and gated payment actions with role-based permission checks and route guards.",
      "Kept the full-capture workflow working alongside the new one.",
      "Reached 90%+ unit test coverage for the module.",
    ],
    impact: [
      "Delivered the capability the customer asked for.",
      "Released it as a platform feature any merchant can switch on, instead of a customer-specific build.",
      "Gave merchants a way to collect payment in stages as orders are fulfilled.",
      "Added the new workflow without breaking full capture.",
    ],
    decisions: [
      "Built capture rows with a dynamic FormArray, so the number of captures isn’t hard-coded.",
      "Unlocked capture rows one at a time, so captures always run in sequence.",
      "Guarded each capture while its request was in flight, so it couldn’t be sent twice.",
      "Rebuilt transaction state from backend event logs rather than trusting local UI state.",
      "Shipped one platform feature with per-merchant feature flags instead of a customer-specific build.",
      "Kept the full-capture workflow intact alongside the new one to limit regression risk.",
    ],
    testing: [
      "Form validation: zero, negative and excess capture amounts.",
      "Sequencing: each capture row unlocks only after the previous one succeeds.",
      "Duplicate prevention: repeated clicks and in-flight requests.",
      "API handling: successful and failed responses.",
      "Final capture: completing the capture sequence.",
      "Transaction states: capture, void, refund and reversal.",
      "Access control: role-based restrictions on payment actions.",
      "Feature flags: behaviour with the feature on and off.",
      "Regression: the full-capture workflow.",
    ],
    nextSteps: [
      "Use merchant feedback and production insights to optimize the user experience, particularly for transactions involving a large number of sequential captures.",
    ],
  },
  {
    id: 2,
    title: "Runtime Configuration Manager",
    context: "Verifone · Staged",
    facts: {
      company: "Verifone",
      role: "Full-stack engineer",
      status: "Staged",
    },
    description:
      "Extended an internal React-based Configuration Manager and integrated it with the Angular merchant payments portal, giving it centralized, environment-aware runtime configuration through Node.js, Express and AWS S3, so configuration-only changes depend less on rebuilds.",
    problem:
      "The Angular portal took its environment configuration from TypeScript files compiled in at build time, so even a configuration-only change, such as an API endpoint, feature flag or authentication setting, could mean rebuilding and redeploying. Across development, testing, staging and regional production environments, that added operational overhead and made configuration harder to maintain. The goal was to separate configuration from application code, manage it in one place and let supported settings change independently of releases, while staying compatible with the portal's environments and modules.",
    role: "Extended the internal React-based Configuration Manager, built Node.js and Express endpoints that publish environment-specific JSON configuration to AWS S3, and integrated remote configuration loading into the Angular payments portal. Implemented environment detection, retry and fallback, centralized configuration access and runtime authentication settings, while keeping build-time configuration working.",
    metrics: [
      {
        value: "3",
        label: "remote load attempts before fallback",
      },
      {
        value: "2",
        label: "configuration layers: runtime and bundled",
      },
      {
        value: "4",
        label: "integrated parts: React, Express, AWS S3, Angular",
      },
    ],
    diagram: {
      src: "/images/runtime-config-flow.svg",
      alt: "Runtime configuration flow. Publish: the React tool and Express API save JSON configuration to AWS S3. Detect: the Angular app picks its environment from the hostname. Load: it fetches the remote configuration, with up to 3 attempts. Ready: ConfigService and OAuth2 settings are set. If every attempt fails, the app falls back to its bundled configuration and still reaches Ready.",
      caption: "Simplified flow. Select the diagram to open it full size.",
    },
    technologies: [
      "React",
      "Node.js",
      "Express",
      "TypeScript",
      "Angular",
      "AWS S3",
      "SCSS Modules",
    ],
    highlights: [
      "Extended the internal Configuration Manager with React, TypeScript and SCSS Modules to manage environment-specific configuration.",
      "Built Node.js and Express REST endpoints that publish JSON configuration to AWS S3.",
      "Integrated an environment-aware runtime configuration loader into the Angular payments portal.",
      "Detected the environment from the hostname to resolve the right remote configuration.",
      "Made loading resilient, with bounded retry attempts and a fallback to bundled configuration.",
      "Centralized configuration access through Angular's ConfigService.",
      "Connected runtime OAuth2 settings to AuthenticationService for environment-specific sign-in.",
      "Kept the TypeScript environment files and application modules working.",
      "Separated supported configuration-only changes from the application build.",
    ],
    impact: [
      "Designed so supported configuration values can change without rebuilding the application.",
      "Centralizes environment-specific API endpoints, feature flags and authentication settings in one place.",
      "Improves consistency through a single configuration access point.",
      "Stays compatible with the build-time environment configuration.",
      "Retry and fallback make application startup more resilient.",
      "Lays the groundwork for faster configuration-only changes across QA, staging and production.",
    ],
    decisions: [
      "Moved configuration from build time to runtime, so supported settings change without a rebuild, at the cost of a new startup dependency.",
      "Detected the environment from the hostname instead of choosing configuration by hand at build time; this relies on accurate, controlled environment mappings.",
      "Paired bounded retries with a bundled fallback, so a transient S3 failure doesn't stop startup. The catch: retries can slow startup and fallback values can go stale.",
      "Routed all configuration, including OAuth2 settings, through one ConfigService to cut scattered dependencies, with authentication values still needing strict validation.",
      "Integrated incrementally alongside the TypeScript environment files to stay compatible, accepting two configuration paths to maintain for now.",
    ],
    nextSteps: [
      "Release the staged integration through a controlled production rollout, validating environment isolation, startup behavior and fallback reliability.",
      "Add schema-based configuration validation, version history and rollback to strengthen configuration integrity and recovery.",
      "Balance configuration freshness and startup performance with controlled cache revalidation and production monitoring.",
    ],
  },
  {
    id: 3,
    title: "Transaction List Optimization",
    context: "Verifone · Production",
    facts: {
      company: "Verifone",
      role: "Frontend engineer",
      status: "In production",
    },
    description:
      "Optimized enterprise transaction browsing with user-level, hierarchy-aware retrieval and entity-based search for the paginated transaction list, so users with very large merchant structures aren't served unnecessarily broad transaction requests.",
    problem:
      "Verifone's enterprise payment portal supports hierarchical business structures, and a single user can have access to thousands of entities. Loading every transaction for such a user by default could mean expensive API requests, heavier database processing, larger responses and a slower experience. But making filters mandatory for everyone would add needless friction for users with smaller structures. The challenge was an adaptive workflow that balanced usability and performance based on how many entities the logged-in user has.",
    role: "Owned the frontend implementation of the conditional, hierarchy-aware transaction retrieval flow in the Angular portal.",
    metrics: [
      {
        value: "10,000",
        label: "entities per user before the list needs narrowing",
      },
      {
        value: "1",
        label:
          "required selection for larger accounts: a child entity, with the date defaulting to today",
      },
      {
        value: "4",
        label: "distinct states: informational, loading, empty, error",
      },
    ],
    diagram: {
      src: "/images/transaction-list-flow.svg",
      alt: "Transaction list flow. When a user opens the transaction list, a user with up to 10,000 entities gets the paginated list loaded directly. A user with more than 10,000 entities sees a message asking them to select a child entity, with the date set to today; once a child entity is selected, the filtered, paginated list is shown.",
      caption: "Simplified flow. Select the diagram to open it full size.",
    },
    technologies: ["Angular", "TypeScript", "REST APIs"],
    highlights: [
      "Implemented user-level transaction retrieval with a threshold of 10,000 entities.",
      "Loaded the paginated transaction list directly for users with 10,000 entities or fewer.",
      "For users with more, withheld the list until they selected a specific child entity, with the date defaulting to today.",
      "Made the filter requirement conditional on the logged-in user's entity count.",
      "Added an informational message that guides users towards selecting a child entity.",
      "Integrated entity-type and entity-name search and selected-entity grouping with the paginated list.",
      "Kept informational, loading, empty-result and error states distinct.",
    ],
    impact: [
      "Prevented unnecessarily broad transaction retrieval for users with more than 10,000 entities.",
      "Kept browsing frictionless for users with smaller hierarchies.",
      "Guided users towards more targeted, meaningful transaction searches.",
      "Balanced enterprise scale with everyday usability.",
      "Reduced exposure to expensive transaction queries through controlled retrieval.",
    ],
    decisions: [
      "Loaded transactions conditionally per user rather than always, to avoid broad requests for users with very large hierarchies.",
      "Used an entity-count threshold instead of mandatory filters for everyone, so smaller accounts keep direct access while expensive cases stay controlled.",
      "Required a specific child entity for larger accounts and defaulted the date to today, narrowing each request with only one extra step for the user.",
      "Showed an informational message instead of an empty table, so users don't mistake withheld results for no transactions.",
      "Kept both paths on backend pagination, so the new flow never pulled full result sets into the browser.",
    ],
    nextSteps: [
      "Make the 10,000-entity threshold configurable rather than fixed, so it can be tuned per environment.",
      "Track how often larger accounts see the message, to check the threshold against real usage.",
    ],
  },
  {
    id: 4,
    title: "Full-Stack Developer Portfolio",
    context: "Personal project · Live",
    facts: {
      company: "Personal project",
      role: "Sole developer",
      status: "Live",
    },
    description:
      "Designed, built and deployed this portfolio: a React and Express application with MongoDB persistence, shared TypeScript contracts and automated quality gates.",
    technologies: ["React", "TypeScript", "Express", "MongoDB"],
    decisions: [
      "Bundled project data into the client, so pages render instantly while the free-tier API cold-starts.",
      "Shared TypeScript contracts between client and server, so API changes fail at compile time.",
      "Enforced a 100 KiB gzip JavaScript budget in CI and lazy-loaded the project pages.",
    ],
    highlights: [
      "Shared TypeScript API contracts between the React client and Express server.",
      "Searchable, paginated project API with ETag caching and request cancellation.",
      "Bundled project data renders instantly while the free-tier API cold-starts.",
      "CI runs lint, type checks, tests and performance budgets on every push.",
    ],
    metrics: [
      { value: "760+", label: "automated tests" },
      { value: "33", label: "production checks passed" },
      { value: "100 KiB", label: "gzip JavaScript budget, enforced in CI" },
    ],
    repositoryUrl:
      "https://github.com/AkankshaakGupta/akanksha-gupta-portfolio",
    liveUrl: "https://akanksha-gupta-portfolio-1.onrender.com/",
  },
  {
    id: 5,
    title: "Multi-language, Multi-brand Portal",
    context: "Verifone · Production",
    facts: {
      company: "Verifone",
      role: "Frontend engineer",
      status: "In production",
    },
    description:
      "Delivered the US English version of Verifone Central, the Angular merchant and payments portal, added a new language to its i18n setup, and fixed theming across its white-labeled customer brands.",
    problem:
      "One Angular codebase serves merchants in several languages and under several white-labeled customer brands. The portal needed a US English version to act as the default for most customers. Translated strings often run longer than English and broke fixed-width layouts, screens that worked on desktop broke on mobile, and brand styling did not always apply correctly.",
    role: "Owned the US English version, a new language and the white-label theming fixes in the Angular portal.",
    metrics: [
      { value: "2", label: "locales delivered: US English and a new language" },
      { value: "3–4", label: "white-labeled customer brands themed" },
    ],
    technologies: [
      "Angular",
      "TypeScript",
      "Angular Material",
      "Angular i18n",
      "SCSS",
      "Crowdin",
    ],
    highlights: [
      "Implemented the portal's US English version.",
      "Added a new language through app configuration, Crowdin translation files and UI testing.",
      "Fixed Safari, mobile and white-label theming defects across 3–4 customer brands.",
      "Built responsive Angular Material and SCSS screens from Figma handoffs, with OnPush change detection.",
    ],
    decisions: [
      "Fixed brand defects through the theme's CSS variables instead of per-brand style overrides, so one stylesheet serves every brand.",
      "Let layouts flex and wrap for longer translations instead of shortening the translated text.",
      "Checked each screen in every locale and brand before release.",
    ],
    impact: [
      "The US English version serves all of the portal's users and is the default for most customers.",
      "Merchants who use the new language can work in the portal in their own language.",
      "Each white-labeled customer sees its own brand styling consistently.",
    ],
    nextSteps: [
      "Add automated visual regression checks across white-labeled brands and locales to catch layout defects before release.",
      "Run automated WCAG contrast and accessibility audits per brand theme so custom color overrides always stay readable.",
    ],
  },
  {
    id: 6,
    title: "UI Test Automation",
    context: "Verifone · QA automation",
    facts: {
      company: "Verifone",
      role: "Developer, with the QA automation team",
      status: "Delivered",
    },
    description:
      "Raised one portal module's UI automation coverage from 0% to ~90% with Java Selenium tests, and wrote Jest and Spectator unit tests to the team's ~85% coverage target.",
    problem:
      "One enterprise portal module had no automated UI tests, leaving regression verification dependent on manual testing. This limited repeatable feedback during development and increased the risk of UI regressions going undetected before release.",
    role: "Expanded automated regression coverage in collaboration with the QA automation team while taking responsibility for unit testing and end-to-end verification of the Angular feature.",
    metrics: [
      { value: "0% → ~90%", label: "UI automation coverage for one module" },
      { value: "~85%", label: "unit test coverage target worked to" },
    ],
    technologies: [
      "Selenium WebDriver",
      "Java",
      "Maven",
      "Jest",
      "Spectator",
      "Angular",
    ],
    highlights: [
      "Developed browser-based regression tests using Java and Selenium WebDriver within the QA automation team's Maven framework.",
      "Expanded automated UI coverage for a previously unautomated portal module.",
      "Wrote Angular unit tests using Jest and Spectator, working towards the team's ~85% coverage target.",
      "Tested form validation, API success and failure scenarios, and conditional UI states.",
      "Performed end-to-end feature verification before QA handoff.",
    ],
    impact: [
      "Increased UI automation coverage from 0% to ~90% for one portal module.",
      "Established repeatable regression checks, reducing dependence on manual verification for covered scenarios.",
      "Provided an additional layer of automated validation to support QA handoffs and release confidence.",
    ],
    decisions: [
      "Extended the QA automation team's Maven framework instead of introducing a separate testing framework, supporting maintainability and shared ownership.",
      "Used browser-level automation for end-to-end behaviour and unit tests for more granular validation, API response handling and conditional UI logic.",
      "Verified functionality before QA handoff rather than relying only on downstream testing.",
    ],
    nextSteps: [
      "Run critical UI regression tests automatically on pull requests and broader regression suites on scheduled nightly builds.",
      "Introduce targeted visual regression checks and API-mocked smoke tests for critical UI workflows.",
    ],
  },
  {
    id: 7,
    title: "Bug-Reduction Sprint",
    context: "Verifone · Team effort",
    facts: {
      company: "Verifone",
      role: "Developer on the team",
      status: "Completed",
    },
    description:
      "Helped my team cut the open bug count from about 500 to 10, deploying twice a day while holding to code-quality and testing standards.",
    problem:
      "The enterprise portal had accumulated about 500 open defects, creating a substantial triage and regression-testing burden. Clearing the backlog required balancing rapid defect resolution with application stability, code quality and QA verification.",
    role: "Contributed as a frontend developer responsible for defect resolution, multi-environment verification and cross-team collaboration.",
    metrics: [{ value: "~500 → 10", label: "open bugs, as a team" }],
    technologies: ["Angular", "TypeScript"],
    highlights: [
      "Investigated and resolved Angular and TypeScript defects.",
      "Verified fixes locally and across development and QA environments.",
      "Participated in twice-daily deployments to accelerate QA feedback.",
      "Maintained the team's coding and testing standards throughout the sprint.",
      "Collaborated with other teams and helped teammates resolve technical blockers.",
    ],
    impact: [
      "Contributed to a team-wide reduction of about 98% in the open defect backlog.",
      "Significantly narrowed the remaining defect triage and resolution scope.",
      "Supported release confidence through frequent QA verification and consistent quality practices.",
    ],
    decisions: [
      "Favoured frequent, smaller deployments over large bundled releases to make regressions easier to isolate.",
      "Protected code quality instead of prioritising defect closure counts at the expense of maintainability.",
      "Validated fixes across multiple environments rather than relying solely on local behaviour.",
    ],
    nextSteps: [
      "Introduce structured defect categorisation and root-cause analysis to identify recurring failure patterns.",
      "Convert recurring defects into automated regression tests integrated into CI quality gates.",
      "Track defect arrival rates, severity, reopening rates and backlog thresholds to identify emerging quality risks earlier.",
    ],
  },
];

// Same filtering, ordering and pagination as the API.
export function queryProjects(
  data: readonly Project[],
  query: ProjectPageQuery,
): ProjectPageResponse {
  const { page, pageSize, technology } = query;
  const search = query.search.toLowerCase();

  const matches = data
    .filter(
      (project) =>
        (technology === "All" || project.technologies.includes(technology)) &&
        (search === "" ||
          project.title.toLowerCase().includes(search) ||
          project.description.toLowerCase().includes(search) ||
          project.technologies.some((item) =>
            item.toLowerCase().includes(search),
          )),
    )
    .sort((first, second) => first.id - second.id);

  const total = matches.length;
  const totalPages = Math.ceil(total / pageSize);
  const offset = (page - 1) * pageSize;

  return {
    items: matches.slice(offset, offset + pageSize),
    pagination: {
      page,
      pageSize,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: totalPages > 0 && page > 1,
    },
  };
}
