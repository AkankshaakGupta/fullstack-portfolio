import type { Project } from "@portfolio/contracts";

import type { ProjectDocument } from "../models/projectDocument.js";

export function toProject(document: ProjectDocument): Project {
  return {
    id: document.id,
    title: document.title,
    description: document.description,
    technologies: [...document.technologies],
    highlights: [...document.highlights],
    ...(document.context && { context: document.context }),
    ...(document.problem && { problem: document.problem }),
    ...(document.role && { role: document.role }),
    ...(document.aiUsage && { aiUsage: document.aiUsage }),
    ...(document.metrics && {
      metrics: document.metrics.map((metric) => ({ ...metric })),
    }),
    ...(document.decisions && { decisions: [...document.decisions] }),
    ...(document.nextSteps && { nextSteps: [...document.nextSteps] }),
    ...(document.diagram && { diagram: { ...document.diagram } }),
    ...(document.impact && { impact: [...document.impact] }),
    ...(document.testing && { testing: [...document.testing] }),
    ...(document.facts && { facts: { ...document.facts } }),
    ...(document.repositoryUrl && { repositoryUrl: document.repositoryUrl }),
    ...(document.liveUrl && { liveUrl: document.liveUrl }),
  };
}
