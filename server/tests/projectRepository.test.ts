
import {
  describe,
  it,
  expect,
} from "vitest";

import type {
  Project,
  ProjectPageQuery,
} from "@portfolio/contracts";

import {
  createInMemoryProjectRepository,
} from "../src/repositories/projectRepository.js";

const projects: Project[] = [
  {
    id: 3,
    title: "React Portfolio",
    description: "A personal portfolio.",
    technologies: ["React"],
    highlights: [],
  },
  {
    id: 1,
    title: "Payments Dashboard",
    description: "Transaction management.",
    technologies: ["Angular"],
    highlights: [],
  },
  {
    id: 2,
    title: "React Configuration Manager",
    description: "Runtime configuration.",
    technologies: ["React"],
    highlights: [],
  },
];

const defaultQuery: ProjectPageQuery = {
  page: 1,
  pageSize: 10,
  search: "",
  technology: "All",
};

describe("In-memory project pagination", () => {
  it("returns projects in deterministic order", async () => {
    const repository =
      createInMemoryProjectRepository(projects);

    const result = await repository.findPage(
      defaultQuery,
    );

    expect(
      result.items.map((project) => project.id),
    ).toEqual([1, 2, 3]);

    expect(result.total).toBe(3);
  });

  it("returns only the requested page", async () => {
    const repository =
      createInMemoryProjectRepository(projects);

    const result = await repository.findPage({
      ...defaultQuery,
      page: 2,
      pageSize: 1,
    });

    expect(
      result.items.map((project) => project.id),
    ).toEqual([2]);

    expect(result.total).toBe(3);
  });

  it("returns the filtered total", async () => {
    const repository =
      createInMemoryProjectRepository(projects);

    const result = await repository.findPage({
      ...defaultQuery,
      technology: "React",
      pageSize: 1,
    });

    expect(
      result.items.map((project) => project.id),
    ).toEqual([2]);

    expect(result.total).toBe(2);
  });
});



describe("In-memory project filtering", () => {
  const repository =
    createInMemoryProjectRepository(projects);

  it("searches titles case-insensitively", async () => {
    const result = await repository.findPage({
      ...defaultQuery,
      search: "pOrTfOLiO",
    });

    expect(
      result.items.map((project) => project.id),
    ).toEqual([3]);

    expect(result.total).toBe(1);
  });

  it("searches project descriptions", async () => {
    const result = await repository.findPage({
      ...defaultQuery,
      search: "transaction",
    });

    expect(
      result.items.map((project) => project.id),
    ).toEqual([1]);

    expect(result.total).toBe(1);
  });

  it("searches project technologies", async () => {
    const result = await repository.findPage({
      ...defaultQuery,
      search: "angular",
    });

    expect(
      result.items.map((project) => project.id),
    ).toEqual([1]);

    expect(result.total).toBe(1);
  });

  it("filters by Angular technology", async () => {
    const result = await repository.findPage({
      ...defaultQuery,
      technology: "Angular",
    });

    expect(
      result.items.map((project) => project.id),
    ).toEqual([1]);

    expect(result.total).toBe(1);
  });

  it("combines search and technology filters", async () => {
    const result = await repository.findPage({
      ...defaultQuery,
      technology: "React",
      search: "configuration",
    });

    expect(
      result.items.map((project) => project.id),
    ).toEqual([2]);

    expect(result.total).toBe(1);
  });

  it("returns no results for conflicting filters", async () => {
    const result = await repository.findPage({
      ...defaultQuery,
      technology: "Angular",
      search: "React",
    });

    expect(result).toEqual({
      items: [],
      total: 0,
    });
  });

  it("returns no results for an unmatched search", async () => {
    const result = await repository.findPage({
      ...defaultQuery,
      search: "Nonexistent project",
    });

    expect(result).toEqual({
      items: [],
      total: 0,
    });
  });

  it("treats regex characters as literal text", async () => {
    const result = await repository.findPage({
      ...defaultQuery,
      search: ".*",
    });

    expect(result).toEqual({
      items: [],
      total: 0,
    });
  });
});

describe("In-memory pagination boundaries", () => {
  const repository =
    createInMemoryProjectRepository(projects);

  it("returns a partial final page", async () => {
    const result = await repository.findPage({
      ...defaultQuery,
      page: 2,
      pageSize: 2,
    });

    expect(
      result.items.map((project) => project.id),
    ).toEqual([3]);

    expect(result.total).toBe(3);
  });

  it("returns an empty page beyond the available records", async () => {
    const result = await repository.findPage({
      ...defaultQuery,
      page: 10,
      pageSize: 2,
    });

    expect(result).toEqual({
      items: [],
      total: 3,
    });
  });

  it("handles an empty repository", async () => {
    const emptyRepository =
      createInMemoryProjectRepository([]);

    await expect(
      emptyRepository.findPage(defaultQuery),
    ).resolves.toEqual({
      items: [],
      total: 0,
    });
  });

  it("does not mutate the original project order", async () => {
    const originalOrder = projects.map(
      (project) => project.id,
    );

    await repository.findPage(defaultQuery);

    expect(
      projects.map((project) => project.id),
    ).toEqual(originalOrder);
  });

  it("returns consistent results for repeated queries", async () => {
    const query: ProjectPageQuery = {
      ...defaultQuery,
      page: 1,
      pageSize: 2,
    };

    const first =
      await repository.findPage(query);

    const second =
      await repository.findPage(query);

    expect(first).toEqual(second);
  });
});
