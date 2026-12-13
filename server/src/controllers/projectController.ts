import type { Request, RequestHandler, Response, NextFunction } from "express";
import type { ProjectService } from "../services/projectService.js";

import { AppError } from "../errors/AppError.js";

const PROJECT_CACHE_CONTROL = "private, max-age=60, must-revalidate";

export type ProjectController = {
  getProjects: RequestHandler;
  getProjectDetails: RequestHandler<{ id: string }>;
};

export function createProjectController(
  projectService: ProjectService,
): ProjectController {
  const getProjects: RequestHandler = async (
    _req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const projects = await projectService.listProjects();

      res.setHeader("Cache-Control", PROJECT_CACHE_CONTROL);

      res.status(200).json(projects);
    } catch {
      next(new AppError("PROJECT_LIST_FAILED"));
    }
  };

  const getProjectDetails: RequestHandler<{
    id: string;
  }> = async (req, res, next) => {
    try {
      const result = await projectService.findProjectDetails(req.params.id);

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
          res.setHeader("Cache-Control", PROJECT_CACHE_CONTROL);

          res.status(200).json(result.project);
          return;
      }
    } catch {
      next(new AppError("PROJECT_LOOKUP_FAILED"));
    }
  };

  return {
    getProjects,
    getProjectDetails,
  };
}
