
import {
  describe,
  it,
  expect,
  vi,
} from "vitest";

import {
  ObjectId,
  type Collection,
  type WithId,
} from "mongodb";

import type {
  ProjectDocument,
} from "../src/database/models/projectDocument.js";

import {
  createMongoProjectRepository, ProjectCollectionReader
} from "../src/repositories/mongoProjectRepository.js";

const document: WithId<ProjectDocument> = {
  _id: new ObjectId(),
  id: 2,
  title: "Sample Project",
  description: "A fictional project.",
  technologies: ["React"],
  highlights: ["Reusable components"],
};

function createFixture() {
  const findOne = vi.fn<
    Collection<ProjectCollectionReader>["findOne"]
  >();

  const find = vi.fn<
    Collection<ProjectCollectionReader>["find"]
  >();

  const repository = createMongoProjectRepository({
    find,
    findOne,
  });

  return { repository, findOne, find };
}

describe("Mongo project repository", () => {
  it("returns public project fields without _id", async () => {
    const { repository, findOne } = createFixture();

    findOne.mockResolvedValue(document);

    const result = await repository.findById(2);

    expect(findOne).toHaveBeenCalledWith({ id: 2 });

    expect(result).toEqual({
      id: document.id,
      title: document.title,
      description: document.description,
      technologies: document.technologies,
      highlights: document.highlights,
    });

    expect(result).not.toHaveProperty("_id");
  });

  it("returns null for a missing project", async () => {
    const { repository, findOne } = createFixture();

    findOne.mockResolvedValue(null);

    await expect(repository.findById(999))
      .resolves.toBeNull();
  });

  it("propagates query failures", async () => {
    const { repository, findOne } = createFixture();

    findOne.mockRejectedValue(
      new Error("Database unavailable")
    );

    await expect(repository.findById(2))
      .rejects.toThrow("Database unavailable");
  });
});