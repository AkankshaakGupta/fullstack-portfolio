import { describe, expect, it, vi } from "vitest";

import { ObjectId, type WithId } from "mongodb";

import type { ProjectDocument } from "../src/database/models/projectDocument.js";

import { createMongoProjectRepository } from "../src/repositories/mongoProjectRepository.js";

import type { ProjectPageQuery } from "@portfolio/contracts";

const document: WithId<ProjectDocument> = {
  _id: new ObjectId(),
  id: 2,
  title: "Sample Project",
  description: "A fictional project.",
  technologies: ["React"],
  highlights: ["Reusable components"],
};

function createFixture() {
  const cursor = {
    sort: vi.fn(),
    skip: vi.fn(),
    limit: vi.fn(),
    toArray: vi.fn(),
  };

  cursor.sort.mockReturnValue(cursor);
  cursor.skip.mockReturnValue(cursor);
  cursor.limit.mockReturnValue(cursor);

  cursor.toArray.mockResolvedValue([document]);

  const findOne = vi.fn();

  const find = vi.fn().mockReturnValue(cursor);

  const countDocuments = vi.fn().mockResolvedValue(1);

  const repository = createMongoProjectRepository({
    find,
    findOne,
    countDocuments,
  });

  return {
    repository,
    findOne,
    find,
    countDocuments,
    cursor,
  };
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

    await expect(repository.findById(999)).resolves.toBeNull();
  });

  it("propagates query failures", async () => {
    const { repository, findOne } = createFixture();

    findOne.mockRejectedValue(new Error("Database unavailable"));

    await expect(repository.findById(2)).rejects.toThrow(
      "Database unavailable",
    );
  });
});

const defaultQuery: ProjectPageQuery = {
  page: 1,
  pageSize: 10,
  search: "",
  technology: "All",
};

describe("Mongo project repository pagination", () => {
  it("uses an empty filter by default", async () => {
    const { repository, find, countDocuments } = createFixture();

    await repository.findPage(defaultQuery);

    expect(find).toHaveBeenCalledWith({});

    expect(countDocuments).toHaveBeenCalledWith({});
  });

  it("uses deterministic sorting", async () => {
    const { repository, cursor } = createFixture();

    await repository.findPage(defaultQuery);

    expect(cursor.sort).toHaveBeenCalledWith({ id: 1 });
  });

  it("calculates the correct pagination offset", async () => {
    const { repository, cursor } = createFixture();

    await repository.findPage({
      ...defaultQuery,
      page: 3,
      pageSize: 5,
    });

    expect(cursor.skip).toHaveBeenCalledWith(10);

    expect(cursor.limit).toHaveBeenCalledWith(5);
  });

  it("uses zero offset on the first page", async () => {
    const { repository, cursor } = createFixture();

    await repository.findPage(defaultQuery);

    expect(cursor.skip).toHaveBeenCalledWith(0);
  });

  it("constructs a technology filter", async () => {
    const { repository, find, countDocuments } = createFixture();

    await repository.findPage({
      ...defaultQuery,
      technology: "React",
    });

    const expectedFilter = {
      technologies: "React",
    };

    expect(find).toHaveBeenCalledWith(expectedFilter);

    expect(countDocuments).toHaveBeenCalledWith(expectedFilter);
  });

  it("constructs a case-insensitive search filter", async () => {
    const { repository, find } = createFixture();

    await repository.findPage({
      ...defaultQuery,
      search: "react",
    });

    expect(find).toHaveBeenCalledWith({
      $or: [
        { title: /react/i },
        { description: /react/i },
        { technologies: /react/i },
      ],
    });
  });

  it("combines technology and search filters", async () => {
    const { repository, find, countDocuments } = createFixture();

    await repository.findPage({
      ...defaultQuery,
      technology: "React",
      search: "portfolio",
    });

    const expectedFilter = {
      technologies: "React",
      $or: [
        { title: /portfolio/i },
        { description: /portfolio/i },
        { technologies: /portfolio/i },
      ],
    };

    expect(find).toHaveBeenCalledWith(expectedFilter);

    expect(countDocuments).toHaveBeenCalledWith(expectedFilter);
  });

  it("escapes regex characters in search filters", async () => {
    const { repository, find } = createFixture();

    await repository.findPage({
      ...defaultQuery,
      search: "C++",
    });

    expect(find).toHaveBeenCalledWith({
      $or: [
        { title: /C\+\+/i },
        { description: /C\+\+/i },
        { technologies: /C\+\+/i },
      ],
    });
  });

  it("returns public project fields", async () => {
    const { repository } = createFixture();

    const result = await repository.findPage(defaultQuery);

    expect(result.items).toEqual([
      {
        id: document.id,
        title: document.title,
        description: document.description,
        technologies: document.technologies,
        highlights: document.highlights,
      },
    ]);

    expect(result.items[0]).not.toHaveProperty("_id");
  });

  it("returns the total matching record count", async () => {
    const { repository, countDocuments } = createFixture();

    countDocuments.mockResolvedValue(25);

    const result = await repository.findPage({
      ...defaultQuery,
      pageSize: 1,
    });

    expect(result.items).toHaveLength(1);
    expect(result.total).toBe(25);
  });

  it("returns an empty result for no matches", async () => {
    const { repository, cursor, countDocuments } = createFixture();

    cursor.toArray.mockResolvedValue([]);
    countDocuments.mockResolvedValue(0);

    await expect(repository.findPage(defaultQuery)).resolves.toEqual({
      items: [],
      total: 0,
    });
  });

  it("preserves total for an out-of-range page", async () => {
    const { repository, cursor, countDocuments } = createFixture();

    cursor.toArray.mockResolvedValue([]);
    countDocuments.mockResolvedValue(3);

    await expect(
      repository.findPage({
        ...defaultQuery,
        page: 10,
      }),
    ).resolves.toEqual({
      items: [],
      total: 3,
    });
  });

  it("propagates document retrieval failures", async () => {
    const { repository, cursor } = createFixture();

    cursor.toArray.mockRejectedValue(new Error("Project retrieval failed"));

    await expect(repository.findPage(defaultQuery)).rejects.toThrow(
      "Project retrieval failed",
    );
  });

  it("propagates document counting failures", async () => {
    const { repository, countDocuments } = createFixture();

    countDocuments.mockRejectedValue(new Error("Project count failed"));

    await expect(repository.findPage(defaultQuery)).rejects.toThrow(
      "Project count failed",
    );
  });
});
