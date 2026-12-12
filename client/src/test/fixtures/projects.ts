
import type {
  Project,
} from "@portfolio/contracts";

export function createAngularProject(
  overrides: Partial<Project> = {}
): Project {
  const project: Project = {
    id: 1,

    title: "Multiple Partial Capture",

    description:
      "A fictional project fixture for testing payment workflows.",

    technologies: [
      "Angular",
      "TypeScript",
      "RxJS",
    ],

    highlights: [
      "Reusable components",
      "Transaction validation",
    ],

    ...overrides,
  };

  return {
    ...project,
    technologies: [...project.technologies],
    highlights: [...project.highlights],
  };
}

export function createReactProject(
  overrides: Partial<Project> = {}
): Project {
  const project: Project = {
    id: 2,

    title: "Runtime Configuration Manager",

    description:
      "A fictional project fixture for testing runtime configuration.",

    technologies: [
      "React",
      "TypeScript",
      "Vite",
    ],

    highlights: [
      "Runtime configuration",
      "Environment management",
    ],

    ...overrides,
  };

  return {
    ...project,
    technologies: [...project.technologies],
    highlights: [...project.highlights],
  };
}

export function createProjectFixtures(): Project[] {
  return [
    createAngularProject(),
    createReactProject(),
  ];
}
