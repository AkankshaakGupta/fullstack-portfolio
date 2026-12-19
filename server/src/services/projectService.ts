import type {
  Project,
  ProjectPageQuery,
  ProjectPageResponse,
} from "@portfolio/contracts";
import type { ProjectRepository } from "../repositories/projectRepository.js";

export type ProjectDetailsResult =
  | {
      status: "success";
      project: Project;
    }
  | {
      status: "invalid-id";
      message: string;
    }
  | {
      status: "not-found";
    };

export type ProjectService = {
  listProjects(): Promise<Project[]>;
  listProjectsPage(query: ProjectPageQuery): Promise<ProjectPageResponse>;
  findProjectDetails(rawId: string): Promise<ProjectDetailsResult>;
  getProjects(): Promise<Project[]>;
  getProjectById(
    rawId: string,
  ): Promise<
    | { status: "success"; project: Project }
    | { status: "invalid"; message: string }
    | { status: "not-found" }
  >;
};

export function createProjectService(
  repository: ProjectRepository,
): ProjectService {
  const listProjects = async (): Promise<Project[]> =>
    await repository.findAll();

  const findProjectDetails = async (
    rawId: string,
  ): Promise<ProjectDetailsResult> => {
    if (rawId.length > 1 && rawId.startsWith("0")) {
      return {
        status: "invalid-id",
        message: "Invalid project ID. ",
      };
    }

    const projectId =
      rawId.length > 0 && !/[^0-9]/.test(rawId) ? Number(rawId) : NaN;

    if (!Number.isSafeInteger(projectId) || projectId <= 0) {
      return {
        status: "invalid-id",
        message: "Invalid project ID. ",
      };
    }

    const project = await repository.findById(projectId);

    if (!project) {
      return { status: "not-found" };
    }

    return { status: "success", project };
  };

  return {
    async listProjects(): Promise<Project[]> {
      return await listProjects();
    },

    async listProjectsPage(
      query: ProjectPageQuery,
    ): Promise<ProjectPageResponse> {
      const { items, total } = await repository.findPage(query);

      const { page, pageSize } = query;

      const totalPages = Math.ceil(total / pageSize);

      return {
        items,

        pagination: {
          page,
          pageSize,
          total,
          totalPages,

          hasNextPage: page < totalPages,

          hasPreviousPage: totalPages > 0 && page > 1,
        },
      };
    },

    async findProjectDetails(rawId: string): Promise<ProjectDetailsResult> {
      return await findProjectDetails(rawId);
    },

    async getProjects(): Promise<Project[]> {
      return await listProjects();
    },

    async getProjectById(rawId: string) {
      const result = await findProjectDetails(rawId);

      if (result.status === "invalid-id") {
        return {
          status: "invalid" as const,
          message: result.message,
        };
      }

      return result;
    },
  };
}
