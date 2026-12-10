
import {
  describe,
  it,
  expect,
  vi,
} from "vitest";

import type { Collection } from "mongodb";
import type { Project } from "@portfolio/contracts";

import type {
  ProjectDocument,
} from "../src/database/models/projectDocument.js";

import {
  seedProjects,
} from "../src/database/seedProjects.js";

const project: Project = {
  id: 1,
  title: "Sample Angular Project",
  description: "A fictional project.",
  technologies: ["Angular", "TypeScript"],
  highlights: ["Reusable components"],
};

function createFixture() {
  const createIndex = vi.fn<
    Collection<ProjectDocument>["createIndex"]
  >().mockResolvedValue("uniq_project_id") as unknown as
    Collection<ProjectDocument>["createIndex"];

  const updateOne = vi.fn<
    Collection<ProjectDocument>["updateOne"]
  >();

  return {
    createIndex,
    updateOne,
  };
}

describe("seedProjects", () => {
  it("creates a unique project ID index and upserts data", async () => {
    const collection = createFixture();

    collection.updateOne.mockResolvedValue({
      acknowledged: true,
      matchedCount: 0,
      modifiedCount: 0,
      upsertedCount: 1,
      upsertedId: null,
    });

    const result = await seedProjects(
      collection,
      [project]
    );

    expect(collection.createIndex)
      .toHaveBeenCalledWith(
        { id: 1 },
        {
          unique: true,
          name: "uniq_project_id",
        }
      );

    expect(collection.updateOne)
      .toHaveBeenCalledWith(
        { id: 1 },
        { $set: project },
        { upsert: true }
      );

    expect(result).toEqual({
      total: 1,
      inserted: 1,
      matched: 0,
      modified: 0,
    });
  });

  it("rejects duplicate seed IDs before writing", async () => {
    const collection = createFixture();

    await expect(
      seedProjects(collection, [
        project,
        { ...project, title: "Duplicate" },
      ])
    ).rejects.toThrow("Duplicate seed project ID");

    expect(collection.createIndex)
      .not.toHaveBeenCalled();

    expect(collection.updateOne)
      .not.toHaveBeenCalled();
  });

  it("rejects invalid project identifiers", async () => {
    const collection = createFixture();

    await expect(
      seedProjects(collection, [
        { ...project, id: -1 },
      ])
    ).rejects.toThrow("Invalid project ID");

    expect(collection.updateOne)
      .not.toHaveBeenCalled();
  });

  it("reports existing unchanged documents", async () => {
    const collection = createFixture();

    collection.updateOne.mockResolvedValue({
      acknowledged: true,
      matchedCount: 1,
      modifiedCount: 0,
      upsertedCount: 0,
      upsertedId: null,
    });

    const result = await seedProjects(
      collection,
      [project]
    );

    expect(result).toEqual({
      total: 1,
      inserted: 0,
      matched: 1,
      modified: 0,
    });
  });

  it("propagates database failures", async () => {
    const collection = createFixture();

    collection.updateOne.mockRejectedValue(
      new Error("Database write failed")
    );

    await expect(
      seedProjects(collection, [project])
    ).rejects.toThrow("Database write failed");
  });
});
