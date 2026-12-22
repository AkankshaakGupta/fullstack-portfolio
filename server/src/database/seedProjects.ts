import type { Collection } from "mongodb";
import type { Project } from "@portfolio/contracts";

import type { ProjectDocument } from "./models/projectDocument.js";

type ProjectSeedCollection = Pick<
  Collection<ProjectDocument>,
  "createIndex" | "updateOne"
>;

export type ProjectSeedResult = {
  total: number;
  inserted: number;
  matched: number;
  modified: number;
};

export async function seedProjects(
  collection: ProjectSeedCollection,
  projects: readonly Project[],
): Promise<ProjectSeedResult> {
  const ids = new Set<number>();

  // Validate identifiers before writing.
  for (const project of projects) {
    if (!Number.isSafeInteger(project.id) || project.id <= 0) {
      throw new Error("Invalid project ID.");
    }

    if (ids.has(project.id)) {
      throw new Error(`Duplicate seed project ID: ${project.id}`);
    }

    ids.add(project.id);
  }

  await collection.createIndex(
    { id: 1 },
    {
      unique: true,
      name: "uniq_project_id",
    },
  );

  const summary: ProjectSeedResult = {
    total: projects.length,
    inserted: 0,
    matched: 0,
    modified: 0,
  };

  for (const project of projects) {
    const document: ProjectDocument = {
      id: project.id,
      title: project.title,
      description: project.description,
      technologies: [...project.technologies],
      highlights: [...project.highlights],
      ...(project.context && { context: project.context }),
      ...(project.problem && { problem: project.problem }),
      ...(project.role && { role: project.role }),
      ...(project.aiUsage && { aiUsage: project.aiUsage }),
      ...(project.metrics && {
        metrics: project.metrics.map((metric) => ({ ...metric })),
      }),
      ...(project.decisions && { decisions: [...project.decisions] }),
      ...(project.nextSteps && { nextSteps: [...project.nextSteps] }),
      ...(project.diagram && { diagram: { ...project.diagram } }),
      ...(project.impact && { impact: [...project.impact] }),
      ...(project.testing && { testing: [...project.testing] }),
      ...(project.facts && { facts: { ...project.facts } }),
      ...(project.repositoryUrl && { repositoryUrl: project.repositoryUrl }),
      ...(project.liveUrl && { liveUrl: project.liveUrl }),
    };

    const result = await collection.updateOne(
      { id: project.id },
      {
        $set: document,
      },
      {
        upsert: true,
      },
    );

    if (!result.acknowledged) {
      throw new Error("Project seed write was not acknowledged.");
    }

    summary.inserted += result.upsertedCount;
    summary.matched += result.matchedCount;
    summary.modified += result.modifiedCount;
  }

  return summary;
}
