
import type { Project } from "@portfolio/contracts";

import type {
  ProjectDocument,
} from "../models/projectDocument.js";

export function toProject(
  document: ProjectDocument
): Project {
  return {
    id: document.id,
    title: document.title,
    description: document.description,
    technologies: [...document.technologies],
    highlights: [...document.highlights],
  };
}
