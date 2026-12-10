
import {
  describe,
  it,
  expect,
  vi,
} from "vitest";

import type { Project } from "@portfolio/contracts";

import {
  createProjectService, ProjectService
} from "../src/services/projectService.js";

import type {
  ProjectRepository,
} from "../src/repositories/projectRepository.js";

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
  };

  const service = createProjectService(repository);

  return { repository, service };
}

describe("Project service", () => {
  it("returns all projects", async () => {
    const { repository, service } = createFixture();

    repository.findAll.mockResolvedValue([project]);

    await expect(service.getProjects())
      .resolves.toEqual([project]);
  });

  it("returns a matching project", async () => {
    const { repository, service } = createFixture();

    repository.findById.mockResolvedValue(project);

    await expect(service.getProjectById("2"))
      .resolves.toEqual({
        status: "success",
        project,
      });

    expect(repository.findById)
      .toHaveBeenCalledWith(2);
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

    expect(repository.findById)
      .not.toHaveBeenCalled();
  });

  it("propagates database failures", async () => {
    const { repository, service } = createFixture();

    repository.findAll.mockRejectedValue(
      new Error("Database unavailable")
    );

    await expect(service.getProjects())
      .rejects.toThrow("Database unavailable");
  });
});