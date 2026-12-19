
import type {
  Project,
  ProjectPageQuery,
  ProjectPageResponse,
} from "./index.js";

export const PORTFOLIO_PROJECTS: readonly Project[] = [
  {
    id: 1,
    title: "Multiple Partial Capture",
    description:
      "Merchant-facing feature at Verifone that lets one card authorization be captured in 2–99 sequential steps, built in Angular, TypeScript and RxJS.",
    problem: "Merchants could only capture a payment once, in full.",
    role: "Owned the frontend: dynamic Reactive Forms with per-capture validation, capture, void, refund and reversal API flows, permission checks and a feature flag.",
    metrics: [
      { value: "2–99", label: "captures per authorization" },
      { value: "4", label: "payment actions: capture, void, refund, reversal" },
      { value: "~85%", label: "unit test coverage target worked to" },
    ],
    technologies: [
      "Angular",
      "TypeScript",
      "REST APIs",
    ],
    highlights: [
      "Developed a dedicated UI for multiple partial captures.",
      "Integrated API changes and frontend validations.",
      "Preserved the existing full-capture workflow.",
      "Supported controlled rollout using feature flags.",
    ],
  },
  {
    id: 2,
    title: "Runtime Configuration Manager",
    description:
      "Extended an internal React tool to publish environment-specific configuration to AWS S3, and built runtime config loading for the Angular payment app (staged for release).",
    problem: "Each environment needed its own configuration, and every config change meant a rebuild.",
    role: "Extended the React config tool, wrote its Node.js/Express endpoints and built S3 config loading for the Angular app, staged but not yet released.",
    technologies: [
      "React",
      "Angular",
      "Node.js",
      "Express",
      "AWS S3",
    ],
    highlights: [
      "Developed configuration management UI features using React.",
      "Worked with environment-specific configuration loading.",
      "Implemented retry and fallback handling.",
    ],
  },
  {
    id: 3,
    title: "Transaction List Optimization",
    description:
      "Improved transaction browsing through search, date-based filtering, and pagination.",
    problem: "Large transaction lists were hard to search and browse.",
    role: "Added search, date filters, pagination and clear loading, empty and error states.",
    technologies: [
      "Angular",
      "TypeScript",
      "REST APIs",
    ],
    highlights: [
      "Implemented search and filtering functionality.",
      "Added pagination for large transaction datasets.",
      "Improved loading, empty, and error states.",
    ],
  },
  {
    id: 4,
    title: "Full-Stack Developer Portfolio",
    description:
      "Designed, built and deployed this portfolio: a React and Express application with MongoDB persistence, shared TypeScript contracts and automated quality gates.",
    technologies: [
      "React",
      "TypeScript",
      "Express",
      "MongoDB",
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
      "Angular i18n",
      "Crowdin",
      "Angular Material",
      "SCSS",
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
    highlights: [
      "Wrote Selenium UI tests within the existing Maven framework for the QA automation team.",
      "Raised one module's automation coverage from 0% to ~90%.",
      "Unit-tested form validation, API success and failure paths and conditional UI states.",
      "Verified features end to end before handing them to QA.",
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
        (technology === "All" ||
          project.technologies.includes(technology)) &&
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
