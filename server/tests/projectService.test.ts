import { describe, it, expect, vi } from "vitest";

import {
  createProjectService,
  ProjectService,
} from "../src/services/projectService.js";

import type { ProjectRepository } from "../src/repositories/projectRepository.js";

import type { Project, ProjectPageQuery } from "@portfolio/contracts";

const project: Project = {
  id: 2,
  title: "Sample Project",
  description: "A fictional test project.",
  technologies: ["React"],
  highlights: ["Reusable components"],
};

function createFixture() {
  const repository = {
    findAll: vi.fn<ProjectRepository["findAll"]>(),

    findById: vi.fn<ProjectRepository["findById"]>(),

    findPage: vi.fn<ProjectRepository["findPage"]>(),
  };

  const service = createProjectService(repository);

  return { repository, service };
}

describe("Project service", () => {
  it("returns all projects", async () => {
    const { repository, service } = createFixture();

    repository.findAll.mockResolvedValue([project]);

    await expect(service.getProjects()).resolves.toEqual([project]);
  });

  it("returns a matching project", async () => {
    const { repository, service } = createFixture();

    repository.findById.mockResolvedValue(project);

    await expect(service.getProjectById("2")).resolves.toEqual({
      status: "success",
      project,
    });

    expect(repository.findById).toHaveBeenCalledWith(2);
  });

  it("returns not-found for an absent project", async () => {
    const { repository, service } = createFixture();

    repository.findById.mockResolvedValue(null);

    const result = await service.getProjectById("999");

    expect(result.status).toBe("not-found");
  });

  it("rejects invalid IDs before querying", async () => {
    const { repository, service } = createFixture();

    const result = await service.getProjectById("abc");

    expect(result.status).toBe("invalid");

    expect(repository.findById).not.toHaveBeenCalled();
  });

  it("propagates database failures", async () => {
    const { repository, service } = createFixture();

    repository.findAll.mockRejectedValue(new Error("Database unavailable"));

    await expect(service.getProjects()).rejects.toThrow("Database unavailable");
  });
});

const defaultQuery: ProjectPageQuery = {
  page: 1,
  pageSize: 10,
  search: "",
  technology: "All",
};

describe("Project service pagination", () => {
  it("passes the query to the repository", async () => {
    const { repository, service } = createFixture();

    const query: ProjectPageQuery = {
      ...defaultQuery,
      page: 2,
      pageSize: 5,
      search: "React",
      technology: "React",
    };

    repository.findPage.mockResolvedValue({
      items: [],
      total: 0,
    });

    await service.listProjectsPage(query);

    expect(repository.findPage).toHaveBeenCalledWith(query);

    expect(repository.findPage).toHaveBeenCalledTimes(1);
  });

  it("returns projects with pagination metadata", async () => {
    const { repository, service } = createFixture();

    repository.findPage.mockResolvedValue({
      items: [project],
      total: 1,
    });

    await expect(service.listProjectsPage(defaultQuery)).resolves.toEqual({
      items: [project],

      pagination: {
        page: 1,
        pageSize: 10,
        total: 1,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
      },
    });
  });

  it("rounds up the total page count", async () => {
    const { repository, service } = createFixture();

    repository.findPage.mockResolvedValue({
      items: [],
      total: 23,
    });

    const result = await service.listProjectsPage(defaultQuery);

    expect(result.pagination.totalPages).toBe(3);
  });

  it("calculates exact page counts", async () => {
    const { repository, service } = createFixture();

    repository.findPage.mockResolvedValue({
      items: [],
      total: 20,
    });

    const result = await service.listProjectsPage(defaultQuery);

    expect(result.pagination.totalPages).toBe(2);
  });

  it("indicates a next page on the first page", async () => {
    const { repository, service } = createFixture();

    repository.findPage.mockResolvedValue({
      items: [project],
      total: 25,
    });

    const result = await service.listProjectsPage(defaultQuery);

    expect(result.pagination.hasNextPage).toBe(true);

    expect(result.pagination.hasPreviousPage).toBe(false);
  });

  it("indicates both directions on a middle page", async () => {
    const { repository, service } = createFixture();

    repository.findPage.mockResolvedValue({
      items: [project],
      total: 25,
    });

    const result = await service.listProjectsPage({
      ...defaultQuery,
      page: 2,
    });

    expect(result.pagination.hasNextPage).toBe(true);

    expect(result.pagination.hasPreviousPage).toBe(true);
  });

  it("disables next-page navigation on the last page", async () => {
    const { repository, service } = createFixture();

    repository.findPage.mockResolvedValue({
      items: [project],
      total: 23,
    });

    const result = await service.listProjectsPage({
      ...defaultQuery,
      page: 3,
    });

    expect(result.pagination.hasNextPage).toBe(false);

    expect(result.pagination.hasPreviousPage).toBe(true);
  });

  it("returns zero total pages for no matching records", async () => {
    const { repository, service } = createFixture();

    repository.findPage.mockResolvedValue({
      items: [],
      total: 0,
    });

    await expect(service.listProjectsPage(defaultQuery)).resolves.toEqual({
      items: [],

      pagination: {
        page: 1,
        pageSize: 10,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false,
      },
    });
  });

  it("disables navigation for empty results on a later page", async () => {
    const { repository, service } = createFixture();

    repository.findPage.mockResolvedValue({
      items: [],
      total: 0,
    });

    const result = await service.listProjectsPage({
      ...defaultQuery,
      page: 5,
    });

    expect(result.pagination).toEqual({
      page: 5,
      pageSize: 10,
      total: 0,
      totalPages: 0,
      hasNextPage: false,
      hasPreviousPage: false,
    });
  });

  it("preserves an out-of-range requested page", async () => {
    const { repository, service } = createFixture();

    repository.findPage.mockResolvedValue({
      items: [],
      total: 23,
    });

    const result = await service.listProjectsPage({
      ...defaultQuery,
      page: 10,
    });

    expect(result).toEqual({
      items: [],

      pagination: {
        page: 10,
        pageSize: 10,
        total: 23,
        totalPages: 3,
        hasNextPage: false,
        hasPreviousPage: true,
      },
    });
  });

  it("uses the total count rather than the returned item count", async () => {
    const { repository, service } = createFixture();

    repository.findPage.mockResolvedValue({
      items: [project],
      total: 25,
    });

    const result = await service.listProjectsPage({
      ...defaultQuery,
      pageSize: 5,
    });

    expect(result.items).toHaveLength(1);

    expect(result.pagination.total).toBe(25);

    expect(result.pagination.totalPages).toBe(5);
  });

  it("does not retrieve all projects for a paginated request", async () => {
    const { repository, service } = createFixture();

    repository.findPage.mockResolvedValue({
      items: [],
      total: 0,
    });

    await service.listProjectsPage(defaultQuery);

    expect(repository.findAll).not.toHaveBeenCalled();

    expect(repository.findById).not.toHaveBeenCalled();
  });

  it("propagates repository failures", async () => {
    const { repository, service } = createFixture();

    repository.findPage.mockRejectedValue(new Error("Database unavailable"));

    await expect(service.listProjectsPage(defaultQuery)).rejects.toThrow(
      "Database unavailable",
    );
  });
});
