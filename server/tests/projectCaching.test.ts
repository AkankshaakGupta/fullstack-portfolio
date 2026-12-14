
import {
  describe,
  it,
  expect,
  vi,
} from "vitest";

import request from "supertest";

import type {
  Project,
} from "@portfolio/contracts";

import { createApp } from "../src/app.js";

import {
  loadAppConfig,
} from "../src/config/appConfig.js";

import type {
  ProjectRepository,
} from "../src/repositories/projectRepository.js";

import type {
  ContactRepository,
} from "../src/repositories/contactRepository.js";

const project: Project = {
  id: 1,
  title: "Sample Project",
  description: "Original description",
  technologies: ["React", "TypeScript"],
  highlights: ["Reusable components"],
};

const CACHE_POLICY =
  "private, max-age=60, must-revalidate";

function createFixture() {
  const findAll = vi
    .fn<ProjectRepository["findAll"]>()
    .mockResolvedValue([project]);

  const findById = vi
    .fn<ProjectRepository["findById"]>()
    .mockImplementation(async (id) =>
      id === project.id ? project : null
    );

  const findPage =
    vi.fn<ProjectRepository["findPage"]>()
      .mockResolvedValue({ items: [project], total: 1 });

  const save = vi
    .fn<ContactRepository["save"]>()
    .mockImplementation(async (submission) => ({
      submissionId: submission.id,
      replayed: false,
    }));

  const config = loadAppConfig({
    NODE_ENV: "test",
  });

  const app = createApp({
    config: {
      ...config,
      rateLimits: {
        ...config.rateLimits,
        projects: {
          windowMs: 60_000,
          limit: 20,
        },
      },
    },
    projectRepository: {
      findAll,
      findById,
      findPage,
    },
    contactRepository: {
      save,
    },
  });

  return {
    app,
    findAll,
    findById,
  };
}

describe("Project HTTP caching", () => {
  it.each([
    "/api/projects",
    "/api/projects/1",
  ])(
    "provides cache headers for %s",
    async (path) => {
      const { app } = createFixture();

      const response = await request(app)
        .get(path);

      expect(response.status).toBe(200);

      expect(
        response.headers["cache-control"]
      ).toBe(CACHE_POLICY);

      expect(
        response.headers.etag
      ).toBeTruthy();
    }
  );

  it("returns 304 when the project list is unchanged",
    async () => {
      const { app } = createFixture();

      const initial = await request(app)
        .get("/api/projects");

      expect(initial.status).toBe(200);
      expect(initial.headers.etag)
        .toBeTruthy();

      const response = await request(app)
        .get("/api/projects")
        .set(
          "If-None-Match",
          initial.headers.etag
        );

      expect(response.status).toBe(304);

      expect(response.text).toBe("");

      expect(
        response.headers["cache-control"]
      ).toBe(CACHE_POLICY);
    }
  );

  it("returns updated data when the ETag changes",
    async () => {
      const { app, findAll } =
        createFixture();

      const initial = await request(app)
        .get("/api/projects");

      expect(initial.status).toBe(200);
      expect(initial.headers.etag)
        .toBeTruthy();

      const updatedProject = {
        ...project,
        description: "Updated description",
      };

      findAll.mockResolvedValue([
        updatedProject,
      ]);

      const response = await request(app)
        .get("/api/projects")
        .set(
          "If-None-Match",
          initial.headers.etag
        );

      expect(response.status).toBe(200);

      expect(response.body)
        .toEqual([updatedProject]);

      expect(response.headers.etag)
        .not.toBe(initial.headers.etag);
    }
  );

  it.each([
    {
      path: "/api/projects/abc",
      status: 400,
    },
    {
      path: "/api/projects/999",
      status: 404,
    },
  ])(
    "does not cache HTTP $status responses",
    async ({ path, status }) => {
      const { app } = createFixture();

      const response = await request(app)
        .get(path);

      expect(response.status).toBe(status);

      expect(
        response.headers["cache-control"]
      ).toBe("no-store");
    }
  );

  it("does not cache infrastructure failures",
    async () => {
      const { app, findAll } =
        createFixture();

      findAll.mockRejectedValue(
        new Error("Test database failure")
      );

      const response = await request(app)
        .get("/api/projects");

      expect(response.status).toBe(500);

      expect(
        response.headers["cache-control"]
      ).toBe("no-store");
    }
  );
});
