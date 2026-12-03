
import type { Project } from "../models/project.js";

export const projects: Project[] = [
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
