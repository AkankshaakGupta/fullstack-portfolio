
import {
  getAllProjects,
  getProjectById,
} from "../repositories/projectRepository.js";

import type { Project } from "../models/project.js";

// Possible outcomes of project retrieval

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

// Retrieve all projects

export function listProjects(): Project[] {
  return getAllProjects();
}

// Retrieve individual project details

export function findProjectDetails(
  rawId: string
): ProjectDetailsResult {
  const projectId = Number(rawId);

  // Enforce project ID rules

  if (
    !/^[1-9]\d*$/.test(rawId) ||
    !Number.isSafeInteger(projectId)
  ) {
    return {
      status: "invalid-id",
    };
  }

  const project = getProjectById(projectId);

  if (!project) {
    return {
      status: "not-found",
    };
  }

  return {
    status: "success",
    project,
  };
}
