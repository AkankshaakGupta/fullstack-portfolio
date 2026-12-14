
import {
  describe,
  it,
  expect,
  vi,
} from "vitest";

import request from "supertest";

import {
  PROJECT_QUERY_LIMITS,
  type Project,
} from "@portfolio/contracts";

import {
  createApp,
} from "../src/app.js";

import {
  loadAppConfig,
} from "../src/config/appConfig.js";

import {
  createInMemoryProjectRepository,
  type ProjectRepository,
} from "../src/repositories/projectRepository.js";

import type {
  ContactRepository,
} from "../src/repositories/contactRepository.js";

const API_PATH = "/api/projects/page";

const CACHE_POLICY =
  "private, max-age=60, must-revalidate";

const projects: Project[] = [
  {
    id: 3,
    title: "React.js Portfolio",
    description: "Personal developer portfolio.",
    technologies: ["React", "TypeScript"],
    highlights: ["Custom hooks"],
  },
  {
    id: 1,
    title: "Payments Dashboard",
    description: "Transaction management.",
    technologies: ["Angular", "TypeScript"],
    highlights: ["Reusable components"],
  },
  {
    id: 4,
    title: "ReactXjs Dashboard",
    description: "A fictional dashboard.",
    technologies: ["React"],
    highlights: [],
  },
  {
    id: 2,
    title: "Runtime Configuration Manager",
    description: "Runtime environment configuration.",
    technologies: ["React", "TypeScript"],
    highlights: ["Dynamic configuration"],
  },
];

function createFixture(
  options: {
    rateLimit?: number;
    isShuttingDown?: () => boolean;
  } = {},
) {
  const memoryRepository =
    createInMemoryProjectRepository(projects);

  const repository = {
    findAll:
      vi.fn<ProjectRepository["findAll"]>(
        memoryRepository.findAll,
      ),

    findById:
      vi.fn<ProjectRepository["findById"]>(
        memoryRepository.findById,
      ),

    findPage:
      vi.fn<ProjectRepository["findPage"]>(
        memoryRepository.findPage,
      ),
  };

  const save =
    vi.fn<ContactRepository["save"]>()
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
          limit: options.rateLimit ?? 100,
        },
      },
    },

    projectRepository: repository,

    contactRepository: {
      save,
    },

    isShuttingDown:
      options.isShuttingDown ?? (() => false),
  });

  return {
    app,
    repository,
    save,
  };
}

describe("Paginated project API — success", () => {
  it("returns the default paginated response", async () => {
    const { app } = createFixture();

    const response = await request(app)
      .get(API_PATH)
      .expect("Content-Type", /json/)
      .expect(200);

    expect(response.body.pagination).toEqual({
      page: PROJECT_QUERY_LIMITS.defaultPage,
      pageSize:
        PROJECT_QUERY_LIMITS.defaultPageSize,
      total: 4,
      totalPages: Math.ceil(
        4 / PROJECT_QUERY_LIMITS.defaultPageSize,
      ),
      hasNextPage:
        4 > PROJECT_QUERY_LIMITS.defaultPageSize,
      hasPreviousPage: false,
    });

    expect(response.body.items).toEqual(
      [...projects]
        .sort((a, b) => a.id - b.id)
        .slice(
          0,
          PROJECT_QUERY_LIMITS.defaultPageSize,
        ),
    );
  });

  it("returns the requested page", async () => {
    const { app } = createFixture();

    const response = await request(app)
      .get(API_PATH)
      .query({
        page: 2,
        pageSize: 2,
      })
      .expect(200);

    expect(
      response.body.items.map(
        (project: Project) => project.id,
      ),
    ).toEqual([3, 4]);

    expect(response.body.pagination).toEqual({
      page: 2,
      pageSize: 2,
      total: 4,
      totalPages: 2,
      hasNextPage: false,
      hasPreviousPage: true,
    });
  });

  it("filters projects by React technology", async () => {
    const { app } = createFixture();

    const response = await request(app)
      .get(API_PATH)
      .query({
        technology: "React",
        pageSize: 10,
      })
      .expect(200);

    expect(
      response.body.items.map(
        (project: Project) => project.id,
      ),
    ).toEqual([2, 3, 4]);

    expect(response.body.pagination.total)
      .toBe(3);
  });

  it("filters projects by Angular technology", async () => {
    const { app } = createFixture();

    const response = await request(app)
      .get(API_PATH)
      .query({
        technology: "Angular",
      })
      .expect(200);

    expect(response.body.items).toEqual([
      projects[1],
    ]);

    expect(response.body.pagination.total)
      .toBe(1);
  });

  it("performs case-insensitive search", async () => {
    const { app } = createFixture();

    const response = await request(app)
      .get(API_PATH)
      .query({
        search: "CONFIGURATION",
      })
      .expect(200);

    expect(response.body.items).toEqual([
      projects[3],
    ]);
  });

  it("combines search and technology filtering", async () => {
    const { app } = createFixture();

    const response = await request(app)
      .get(API_PATH)
      .query({
        technology: "React",
        search: "dashboard",
      })
      .expect(200);

    expect(response.body.items).toEqual([
      projects[2],
    ]);

    expect(response.body.pagination.total)
      .toBe(1);
  });

  it("treats regex metacharacters literally", async () => {
    const { app } = createFixture();

    const response = await request(app)
      .get(API_PATH)
      .query({
        search: "React.js",
      })
      .expect(200);

    expect(response.body.items).toEqual([
      projects[0],
    ]);
  });

  it("returns an empty successful response for no matches", async () => {
    const { app } = createFixture();

    const response = await request(app)
      .get(API_PATH)
      .query({
        search: "nonexistent-project",
      })
      .expect(200);

    expect(response.body).toEqual({
      items: [],

      pagination: {
        page: PROJECT_QUERY_LIMITS.defaultPage,
        pageSize:
          PROJECT_QUERY_LIMITS.defaultPageSize,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false,
      },
    });
  });

  it("preserves the total for an out-of-range page", async () => {
    const { app } = createFixture();

    const response = await request(app)
      .get(API_PATH)
      .query({
        page: 10,
        pageSize: 2,
      })
      .expect(200);

    expect(response.body).toEqual({
      items: [],

      pagination: {
        page: 10,
        pageSize: 2,
        total: 4,
        totalPages: 2,
        hasNextPage: false,
        hasPreviousPage: true,
      },
    });
  });

  it("passes normalized query parameters to the repository", async () => {
    const { app, repository } =
      createFixture();

    await request(app)
      .get(API_PATH)
      .query({
        page: "2",
        pageSize: "5",
        search: "  runtime  ",
        technology: "  reACT  ",
      })
      .expect(200);

    expect(repository.findPage)
      .toHaveBeenCalledExactlyOnceWith({
        page: 2,
        pageSize: 5,
        search: "runtime",
        technology: "React",
      });

    expect(repository.findAll)
      .not.toHaveBeenCalled();

    expect(repository.findById)
      .not.toHaveBeenCalled();
  });
});



describe("Paginated project API — validation", () => {
  it.each([
    ["page=0", "page"],
    ["page=-1", "page"],
    ["page=1.5", "page"],
    ["page=abc", "page"],
    ["page=01", "page"],

    [
      `page=${PROJECT_QUERY_LIMITS.maxPage + 1}`,
      "page",
    ],

    ["pageSize=0", "pageSize"],

    [
      `pageSize=${PROJECT_QUERY_LIMITS.maxPageSize + 1}`,
      "pageSize",
    ],

    ["technology=Vue", "technology"],
    ["technology=", "technology"],

    ["page=1&page=2", "page"],

    [
      "technology=React&technology=Angular",
      "technology",
    ],

    ["unknown=value", "query"],

    [
      `search=${"a".repeat(
        PROJECT_QUERY_LIMITS.maxSearchLength + 1,
      )}`,
      "search",
    ],
  ])(
    "rejects invalid query: %s",
    async (query, field) => {
      const { app, repository } =
        createFixture();

      const response = await request(app)
        .get(`${API_PATH}?${query}`)
        .expect("Content-Type", /json/)
        .expect(400);

      expect(response.body).toMatchObject({
        code: "VALIDATION_ERROR",
        message: "Invalid project query.",

        errors: {
          [field]: expect.any(String),
        },
      });

      expect(
        response.headers["cache-control"],
      ).toBe("no-store");

      expect(repository.findPage)
        .not.toHaveBeenCalled();

      expect(repository.findAll)
        .not.toHaveBeenCalled();

      expect(repository.findById)
        .not.toHaveBeenCalled();
    },
  );

  it("returns multiple validation errors", async () => {
    const { app, repository } =
      createFixture();

    const response = await request(app)
      .get(API_PATH)
      .query({
        page: 0,
        pageSize: 0,
        technology: "Vue",
        unknown: "value",
      })
      .expect(400);

    expect(response.body.errors).toMatchObject({
      page: expect.any(String),
      pageSize: expect.any(String),
      technology: expect.any(String),
      query: expect.any(String),
    });

    expect(repository.findPage)
      .not.toHaveBeenCalled();
  });

  it("rejects unsupported nested query parameters", async () => {
    const { app, repository } =
      createFixture();

    const response = await request(app)
      .get(
        `${API_PATH}?page%5B%24gt%5D=0`,
      )
      .expect(400);

    expect(response.body.code)
      .toBe("VALIDATION_ERROR");

    expect(repository.findPage)
      .not.toHaveBeenCalled();
  });
});


describe("Paginated project API — caching", () => {
  it("provides cache headers and an ETag", async () => {
    const { app } = createFixture();

    const response = await request(app)
      .get(API_PATH)
      .expect(200);

    expect(
      response.headers["cache-control"],
    ).toBe(CACHE_POLICY);

    expect(response.headers.etag)
      .toBeTruthy();
  });

  it("returns 304 for an unchanged response", async () => {
    const { app } = createFixture();

    const initial = await request(app)
      .get(API_PATH)
      .expect(200);

    expect(initial.headers.etag)
      .toBeTruthy();

    const response = await request(app)
      .get(API_PATH)
      .set(
        "If-None-Match",
        initial.headers.etag,
      )
      .expect(304);

    expect(response.text).toBe("");

    expect(
      response.headers["cache-control"],
    ).toBe(CACHE_POLICY);
  });

  it("generates a new ETag when project data changes", async () => {
    const { app, repository } =
      createFixture();

    const initial = await request(app)
      .get(API_PATH)
      .expect(200);

    const updatedProject = {
      ...projects[0],
      title: "Updated React Portfolio",
    };

    repository.findPage.mockResolvedValue({
      items: [updatedProject],
      total: 1,
    });

    const response = await request(app)
      .get(API_PATH)
      .set(
        "If-None-Match",
        initial.headers.etag,
      )
      .expect(200);

    expect(response.headers.etag)
      .not.toBe(initial.headers.etag);

    expect(response.body.items)
      .toEqual([updatedProject]);
  });

  it("distinguishes different page representations", async () => {
    const { app } = createFixture();

    const first = await request(app)
      .get(API_PATH)
      .query({
        page: 1,
        pageSize: 1,
      })
      .expect(200);

    const second = await request(app)
      .get(API_PATH)
      .query({
        page: 2,
        pageSize: 1,
      })
      .set(
        "If-None-Match",
        first.headers.etag,
      )
      .expect(200);

    expect(second.headers.etag)
      .not.toBe(first.headers.etag);

    expect(first.body.items[0].id)
      .toBe(1);

    expect(second.body.items[0].id)
      .toBe(2);
  });

  it("caches successful empty responses", async () => {
    const { app } = createFixture();

    const response = await request(app)
      .get(API_PATH)
      .query({
        search: "nonexistent",
      })
      .expect(200);

    expect(response.body.items)
      .toEqual([]);

    expect(
      response.headers["cache-control"],
    ).toBe(CACHE_POLICY);
  });
});


describe("Paginated project API — resilience", () => {
  it("returns a safe HTTP 500 for repository failures", async () => {
    const { app, repository } =
      createFixture();

    repository.findPage.mockRejectedValue(
      new Error("FICTIONAL_DATABASE_DETAIL"),
    );

    const response = await request(app)
      .get(API_PATH)
      .expect(500);

    expect(response.body).toEqual({
      message: "Unable to load projects.",
    });

    expect(response.text)
      .not.toContain(
        "FICTIONAL_DATABASE_DETAIL",
      );

    expect(response.body)
      .not.toHaveProperty("stack");

    expect(
      response.headers["cache-control"],
    ).toBe("no-store");
  });

  it("includes a request correlation ID", async () => {
    const { app } = createFixture();

    const response = await request(app)
      .get(API_PATH)
      .expect(200);

    expect(response.headers["x-request-id"])
      .toMatch(/^[a-f0-9-]{36}$/i);
  });

  it("enforces the existing project rate limiter", async () => {
    const { app, repository } =
      createFixture({
        rateLimit: 2,
      });

    await request(app)
      .get(API_PATH)
      .expect(200);

    await request(app)
      .get(API_PATH)
      .expect(200);

    const response = await request(app)
      .get(API_PATH)
      .expect(429);

    expect(response.body).toEqual({
      message:
        "Too many project requests. Please try again later.",
    });

    expect(
      response.headers["cache-control"],
    ).toBe("no-store");

    expect(repository.findPage)
      .toHaveBeenCalledTimes(2);
  });

  it("returns 503 during graceful shutdown", async () => {
    const { app, repository } =
      createFixture({
        isShuttingDown: () => true,
      });

    const response = await request(app)
      .get(API_PATH)
      .expect(503);

    expect(response.body).toEqual({
      message:
        "Service temporarily unavailable.",
    });

    expect(
      response.headers["cache-control"],
    ).toBe("no-store");

    expect(repository.findPage)
      .not.toHaveBeenCalled();
  });
});

describe("Project API — backward compatibility", () => {
  it("preserves the existing project list response", async () => {
    const { app, repository } =
      createFixture();

    const response = await request(app)
      .get("/api/projects")
      .expect(200);

    expect(Array.isArray(response.body))
      .toBe(true);

    expect(response.body).toEqual(
      [...projects].sort(
        (first, second) =>
          first.id - second.id,
      ),
    );

    expect(repository.findAll)
      .toHaveBeenCalledTimes(1);

    expect(repository.findPage)
      .not.toHaveBeenCalled();
  });

  it("preserves the existing project details endpoint", async () => {
    const { app, repository } =
      createFixture();

    const response = await request(app)
      .get("/api/projects/2")
      .expect(200);

    expect(response.body)
      .toEqual(projects[3]);

    expect(repository.findById)
      .toHaveBeenCalledWith(2);

    expect(repository.findPage)
      .not.toHaveBeenCalled();
  });

  it("registers the static page route before the ID route", async () => {
    const { app, repository } =
      createFixture();

    const response = await request(app)
      .get(API_PATH)
      .expect(200);

    expect(response.body)
      .toHaveProperty("pagination");

    expect(repository.findPage)
      .toHaveBeenCalledTimes(1);

    expect(repository.findById)
      .not.toHaveBeenCalled();
  });

  it("preserves invalid project ID handling", async () => {
    const { app } = createFixture();

    const response = await request(app)
      .get("/api/projects/abc")
      .expect(400);

    expect(response.body).toEqual({
      message: "Invalid project ID",
    });
  });

  it("preserves missing project handling", async () => {
    const { app } = createFixture();

    const response = await request(app)
      .get("/api/projects/999")
      .expect(404);

    expect(response.body).toEqual({
      message: "Project not found",
    });
  });
});
