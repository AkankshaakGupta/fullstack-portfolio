
import type {
  Project,
  ProjectPageQuery,
} from "@portfolio/contracts";

import { projects } from "../data/projects.js";

export type ProjectPageResult = {
  items: Project[];
  total: number;
};

export interface ProjectRepository {
  findAll(): Promise<Project[]>;

  findById(id: number): Promise<Project | null>;

  findPage(
    query: ProjectPageQuery,
  ): Promise<ProjectPageResult>;
}

export function createInMemoryProjectRepository(
  data: readonly Project[] = projects,
): ProjectRepository {
  return {
    async findAll() {
      return [...data].sort(
        (first, second) => first.id - second.id,
      );
    },

    async findById(id) {
      return (
        data.find(
          (project) => project.id === id,
        ) ?? null
      );
    },

    async findPage(query) {
      const {
        page,
        pageSize,
        search,
        technology,
      } = query;

      const normalizedSearch =
        search.toLowerCase();

      // Filter matching projects

      const filteredProjects = data.filter(
        (project) => {
          const matchesTechnology =
            technology === "All" ||
            project.technologies.includes(
              technology,
            );

          const matchesSearch =
            normalizedSearch === "" ||
            project.title
              .toLowerCase()
              .includes(normalizedSearch) ||
            project.description
              .toLowerCase()
              .includes(normalizedSearch) ||
            project.technologies.some(
              (item) =>
                item
                  .toLowerCase()
                  .includes(normalizedSearch),
            );

          return (
            matchesTechnology &&
            matchesSearch
          );
        },
      );

      // Deterministic ordering

      const sortedProjects =
        filteredProjects.sort(
          (first, second) =>
            first.id - second.id,
        );

      // Calculate pagination offset

      const offset = (page - 1) * pageSize;

      // Return requested page

      return {
        items: sortedProjects.slice(
          offset,
          offset + pageSize,
        ),

        total: sortedProjects.length,
      };
    },
  };
}
