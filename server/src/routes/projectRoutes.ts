
import { Router } from "express";

import type {
  ProjectService,
} from "../services/projectService.js";

import {
  createProjectController,
} from "../controllers/projectController.js";

export function createProjectRouter(
  service: ProjectService,
) {
  const router = Router();

  const controller =
    createProjectController(service);

  // Do not cache responses by default.

  router.use((_req, res, next) => {
    res.setHeader(
      "Cache-Control",
      "no-store",
    );

    next();
  });

  // Existing project list

  router.get(
    "/",
    controller.getProjects,
  );

  // Paginated project list

  router.get(
    "/page",
    controller.getProjectsPage,
  );

  // Existing project details

  router.get(
    "/:id",
    controller.getProjectDetails,
  );

  return router;
}
