import type { Project } from "@portfolio/contracts";

import type {
  ProjectRepository,
} from "../repositories/projectRepository.js";

export type ProjectDetailsResult =
  | {
      status: "success";
      project: Project;
    }
  | {
      status: "invalid-id";
    }
  | {
      status: "not-found";
    };

export type ProjectService = {
  listProjects(): Promise<Project[]>;
  findProjectDetails(
    rawId: string
  ): Promise<ProjectDetailsResult>;
};

export function createProjectService(
  repository: ProjectRepository
): ProjectService {
  return {
    async listProjects(): Promise<Project[]> {
      return await repository.findAll();
    },

    async findProjectDetails(
      rawId: string
    ): Promise<ProjectDetailsResult> {
      const projectId = Number(rawId);

      if (
        !/^[1-9]\d*$/.test(rawId) ||
        !Number.isSafeInteger(projectId)
      ) {
        return {
          status: "invalid-id",
        };
      }

      const project = await repository.findById(
        projectId
      );

      if (!project) {
        return {
          status: "not-found",
        };
      }

      return {
        status: "success",
        project,
      };
    },
  };
}
