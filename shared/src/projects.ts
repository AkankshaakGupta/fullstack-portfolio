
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
