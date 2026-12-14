import type { Request, RequestHandler, Response, NextFunction } from "express";
import type { ProjectService } from "../services/projectService.js";
import type {
  ProjectPageResponse,
  ProjectQueryValidationFailure,
} from "@portfolio/contracts";

import {
  validateProjectQuery,
} from "../validators/projectQueryValidator.js";

import { AppError } from "../errors/AppError.js";

const PROJECT_CACHE_CONTROL = "private, max-age=60, must-revalidate";

export type ProjectController = {
  getProjects: RequestHandler;

  getProjectsPage: RequestHandler;

  getProjectDetails:
    RequestHandler<{ id: string }>;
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


const getProjectsPage: RequestHandler =
  async (req, res, next): Promise<void> => {
    try {
      // Validate and normalize HTTP query parameters

      const validation =
        validateProjectQuery(req.query);

      // Return structured validation errors

      if (!validation.valid) {
        const response:
          ProjectQueryValidationFailure = {
            code: "VALIDATION_ERROR",
            message: validation.message,
            errors: validation.errors,
          };

        res.setHeader(
          "Cache-Control",
          "no-store",
        );

        res.status(400).json(response);

        return;
      }

      // Retrieve matching projects and metadata

      const response: ProjectPageResponse =
        await projectService.listProjectsPage(
          validation.values,
        );

      // Cache successful project responses

      res.setHeader(
        "Cache-Control",
        PROJECT_CACHE_CONTROL,
      );

      res.status(200).json(response);
    } catch {
      // Preserve centralized error handling

      next(
        new AppError(
          "PROJECT_LIST_FAILED",
        ),
      );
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
    getProjectsPage,
    getProjectDetails,
  };
}
