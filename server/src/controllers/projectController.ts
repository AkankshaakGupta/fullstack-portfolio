
import type { RequestHandler } from "express";
import { listProjects, findProjectDetails } from "../services/projectService.js";



// GET all projects

export const getProjects: RequestHandler = (
  _req,
  res
) => {
  const projects = listProjects();

  res.status(200).json(projects);
};

// GET an individual project

export const getProjectDetails: RequestHandler<{
  id: string;
}> = (req, res) => {
  const result = findProjectDetails(req.params.id);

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
};
