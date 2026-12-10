
import type { RequestHandler } from "express";
import type {
  ProjectService,
} from "../services/projectService.js";

export type ProjectController = {
  getProjects: RequestHandler;
  getProjectDetails: RequestHandler<{ id: string }>;
};

export function createProjectController(
  projectService: ProjectService
): ProjectController {
  const getProjects: RequestHandler = async (
    _req,
    res,
    next
  ) => {
    try {
      const projects =
        await projectService.listProjects();

      res.status(200).json(projects);
    } catch (error: unknown) {
      next(
        error instanceof Error
          ? error
          : new Error("Unexpected project retrieval error.")
      );
    }
  };

  const getProjectDetails: RequestHandler<{
    id: string;
  }> = async (req, res, next) => {
    try {
      const result =
        await projectService.findProjectDetails(
          req.params.id
        );

      switch (result.status) {
        case "invalid-id":
          res.status(400).json({
            message: "Invalid project ID",
          });
          return;

        case "not-found":
          res.status(404).json({
            message: "Project not found",
          });
          return;

        case "success":
          res.status(200).json(result.project);
          return;
      }
    } catch (error: unknown) {
      next(
        error instanceof Error
          ? error
          : new Error("Unexpected project retrieval error.")
      );
    }
  };

  return {
    getProjects,
    getProjectDetails,
  };
}
