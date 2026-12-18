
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
    ...(document.problem && { problem: document.problem }),
    ...(document.role && { role: document.role }),
    ...(document.metrics && {
      metrics: document.metrics.map((metric) => ({ ...metric })),
    }),
    ...(document.repositoryUrl && { repositoryUrl: document.repositoryUrl }),
    ...(document.liveUrl && { liveUrl: document.liveUrl }),
  };
}
