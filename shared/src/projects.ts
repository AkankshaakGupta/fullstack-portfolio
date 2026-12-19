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
      "The payment workflow allowed only one full capture per authorization, which didn’t fit merchants who fulfil orders in stages. One customer needed to capture payments progressively, so we built it as a platform feature rather than a one-off. The frontend had to handle sequential captures, remaining-balance checks, duplicate submissions and transaction-state sync without breaking the existing full-capture flow.",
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
      "Kept the existing full-capture workflow working alongside the new one.",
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
      "Regression: the existing full-capture workflow.",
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
      status: "Staged, not yet released",
    },
    description:
      "Extended an internal React-based Configuration Manager and integrated it with the Angular merchant payments portal, giving it centralized, environment-aware runtime configuration through Node.js, Express and AWS S3, so configuration-only changes depend less on rebuilds.",
    problem:
      "The Angular portal took its environment configuration from TypeScript files compiled in at build time, so even a configuration-only change, such as an API endpoint, feature flag or authentication setting, could mean rebuilding and redeploying. With 16 documented environment configurations across development, testing, staging and regional production, that added operational overhead and made configuration harder to maintain. The goal was to separate configuration from application code, manage it in one place and let supported settings change independently of releases, while staying compatible with existing environments and modules.",
    role: "Extended the existing React-based Configuration Manager, built Node.js and Express endpoints that publish environment-specific JSON configuration to AWS S3, and integrated remote configuration loading into the Angular payments portal. Implemented environment detection, retry and fallback, centralized configuration access and runtime authentication settings, while keeping the existing build-time configuration working.",
    metrics: [
      {
        value: "16",
        label: "documented environment configurations",
      },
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
      "Kept the existing TypeScript environment files and application modules working.",
      "Separated supported configuration-only changes from the application build.",
    ],
    impact: [
      "Designed so supported configuration values can change without rebuilding the application.",
      "Centralizes environment-specific API endpoints, feature flags and authentication settings in one place.",
      "Improves consistency through a single configuration access point.",
      "Stays compatible with the existing environment configuration system.",
      "Retry and fallback make application startup more resilient.",
      "Lays the groundwork for faster configuration-only changes across QA, staging and production.",
    ],
    decisions: [
      "Runtime over build-time configuration, so supported settings change without a rebuild. Trade-off: the app now depends on loading configuration at runtime.",
      "Hostname-based environment detection, so builds don't need configuration chosen by hand. Trade-off: environment mappings must be accurate and controlled.",
      "AWS S3 for JSON configuration, to store every environment's configuration centrally. Trade-off: needs access, freshness and availability controls.",
      "Bounded retries, to ride out transient load failures. Trade-off: can lengthen startup.",
      "Bundled fallback, to keep the app running when remote configuration is unavailable. Trade-off: bundled values can go stale.",
      "A central ConfigService, to cut direct configuration dependencies across components. Trade-off: every module has to adopt it.",
      "Runtime authentication configuration, to support per-environment OAuth2 settings. Trade-off: authentication values need strict validation.",
      "Incremental integration, to stay compatible with the existing app. Trade-off: both legacy and remote configuration paths must be maintained.",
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
      "Improved transaction browsing through search, date-based filtering, and pagination.",
    problem: "Large transaction lists were hard to search and browse.",
    role: "Added search, date filters, pagination and clear loading, empty and error states.",
    technologies: ["Angular", "TypeScript", "REST APIs"],
    decisions: [
      "Paginated large transaction lists instead of loading everything at once.",
      "Gave loading, empty and error their own states, so users always know what is happening.",
    ],
    highlights: [
      "Added search and date-based filtering to the transaction list.",
      "Added pagination for large transaction datasets.",
      "Designed clear loading, empty and error states.",
      "Became the team's go-to engineer for the Transactions module.",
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
      "One portal had to work in several languages and look right for every white-labeled customer brand.",
    role: "Set up the US English version and a new language through Angular i18n configuration and Crowdin translation files, and fixed Safari, mobile and white-label theming defects.",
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
    problem: "One portal module had no automated UI tests.",
    role: "Wrote Java Selenium UI tests in the existing Maven framework for the QA automation team, plus Jest and Spectator unit tests for the Angular features I built.",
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
    decisions: [
      "Wrote the Selenium tests inside the QA team's existing Maven framework rather than starting a separate one.",
    ],
    highlights: [
      "Wrote Selenium UI tests within the existing Maven framework for the QA automation team.",
      "Raised one module's automation coverage from 0% to ~90%.",
      "Unit-tested form validation, API success and failure paths and conditional UI states.",
      "Verified features end to end before handing them to QA.",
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
      "The portal had a backlog of about 500 open bugs that the team needed to clear.",
    role: "One of the developers on the team: fixed bugs, tested each fix locally and in the dev and QA environments, and worked with other teams to unblock fixes.",
    metrics: [{ value: "~500 → 10", label: "open bugs, as a team" }],
    technologies: ["Angular", "TypeScript"],
    decisions: [
      "Kept code-quality and coding standards on every fix instead of trading them for speed.",
      "Deployed twice a day so fixes reached QA quickly and could be checked in short cycles.",
    ],
    highlights: [
      "Fixed bugs and tested each fix locally, then in the dev and QA environments.",
      "Deployed twice a day to fix, test and verify in short cycles.",
      "Held every fix to the team's code-quality and coding standards.",
      "Worked across teams and helped teammates to unblock fixes.",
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
