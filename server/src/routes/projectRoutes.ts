
import { Router } from "express";

import type {
  ProjectService,
} from "../services/projectService.js";

import {
  createProjectController,
} from "../controllers/projectController.js";

export function createProjectRouter(
  service: ProjectService
) {
  const router = Router();

  const controller =
    createProjectController(service);

  router.get("/", controller.getProjects);

  router.get(
    "/:id",
    controller.getProjectDetails
  );

  return router;
}