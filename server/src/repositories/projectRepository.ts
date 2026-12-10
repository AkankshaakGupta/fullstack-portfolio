
import type { Project } from "@portfolio/contracts";

import { projects } from "../data/projects.js";

export interface ProjectRepository {
  findAll(): Promise<Project[]>;

  findById(id: number): Promise<Project | null>;
}

export function createInMemoryProjectRepository(
  data: readonly Project[] = projects
): ProjectRepository {
  return {
    async findAll() {
      return [...data].sort(
        (first, second) => first.id - second.id
      );
    },

    async findById(id) {
      return data.find(
        (project) => project.id === id
      ) ?? null;
    },
  };
}
