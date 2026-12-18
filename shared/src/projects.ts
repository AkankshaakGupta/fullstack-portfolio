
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
      "Built payment capture workflows with frontend validation and REST API integration while preserving existing payment flows.",
    problem: "Merchants could only capture a payment once, in full.",
    role: "Built the capture UI, validation and API integration, rolled out behind feature flags.",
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
      "Developed configuration management UI and runtime configuration loading features for enterprise applications.",
    problem: "Each environment needed its own configuration, loaded at runtime.",
    role: "Built the configuration UI and runtime loading with retry and fallback handling.",
    technologies: [
      "React",
      "TypeScript",
      "REST APIs",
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
