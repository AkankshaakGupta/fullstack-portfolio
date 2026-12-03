
import { projects } from "../data/projects.js";

import type { Project } from "../models/project.js";

// Retrieve all projects

export function getAllProjects(): Project[] {
  return projects;
}

// Retrieve a project by its unique ID

export function getProjectById(
  id: number
): Project | undefined {
  return projects.find(
    (project) => project.id === id
  );
}
