
import { Router } from "express";

import {
  getProjects,
  getProjectDetails,
} from "../controllers/projectController.js";

const router = Router();

router.get("/", getProjects);

router.get("/:id", getProjectDetails);

export default router;
