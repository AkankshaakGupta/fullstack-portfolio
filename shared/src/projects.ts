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
        label: "module unit test coverage, above the team’s 85% minimum",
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
      src: "/images/capture-lifecycle.svg",
      alt: "State-transition diagram of a capture. Authorized, with the feature on for the merchant, leads to Capture row ready, where the amount must be above zero and no more than the remaining balance, and the role permission is checked. Submit moves to Submitting, where the row is locked so it can't be sent twice. On success the capture is Captured: state is refreshed from the backend and the remaining balance recalculated. From there the next row unlocks, up to 99 captures, or a final capture leads to Capture complete. On failure the request is marked failed, an error is shown and later rows stay locked; retry returns to Capture row ready. Example with fictional amounts: $1,000 authorized, capture $400 leaves $600, capture $350 leaves $250, final capture $250 leaves $0.",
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
      "Extended an internal React tool to publish environment-specific configuration to AWS S3, and built runtime config loading for the Angular payment app (staged for release).",
    problem:
      "Each environment needed its own configuration, and every config change meant a rebuild.",
    role: "Extended the React config tool, wrote its Node.js/Express endpoints and built S3 config loading for the Angular app, staged but not yet released.",
    technologies: [
      "React",
      "Node.js",
      "Express",
      "TypeScript",
      "Angular",
      "AWS S3",
      "SCSS Modules",
    ],
    decisions: [
      "Detected the environment from the hostname, so one build can serve every environment.",
      "Retried failed config loads and fell back to the bundled config, so the app still starts if S3 is unreachable.",
      "Resolved OAuth2 sign-in settings from the same per-environment config.",
    ],
    nextSteps: ["Release the staged runtime loader to production."],
    highlights: [
      "Extended the internal Configuration Manager (React, TypeScript, SCSS Modules).",
      "Wrote its Node.js/Express endpoints to publish environment-specific JSON configuration to AWS S3.",
      "Built runtime S3 config loading for the Angular portal, with hostname-based environment detection, retries and fallback to bundled config (staged for release).",
      "Wired the portal's ConfigService into AuthenticationService so OAuth2 sign-in settings resolve per environment.",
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
