
import { randomUUID } from "node:crypto";

import {
  beforeAll,
  beforeEach,
  afterAll,
  describe,
  it,
  expect,
} from "vitest";

import request from "supertest";

import type { Db, Document } from "mongodb";

import type { Project } from "@portfolio/contracts";

import {
  connectDatabase,
  type DatabaseConnection,
} from "../../src/database/mongoClient.js";

import {
  ensureDatabase,
} from "../../src/database/ensureDatabase.js";

import {
  getContactCollection,
  getProjectCollection,
} from "../../src/database/collections.js";

import {
  seedProjects,
} from "../../src/database/seedProjects.js";

import {
  createMongoContactRepository,
} from "../../src/repositories/mongoContactRepository.js";

import {
  createMongoProjectRepository,
} from "../../src/repositories/mongoProjectRepository.js";

import {
  createApp,
} from "../../src/app.js";

import type {
  ProjectPageQuery,
} from "@portfolio/contracts";

import {
  createInMemoryProjectRepository,
} from "../../src/repositories/projectRepository.js";

const TEST_URI = "mongodb://127.0.0.1:27018";

const databaseName =
  `portfolio_test_${randomUUID().replaceAll("-", "")}`;

let connection: DatabaseConnection | undefined;
let db: Db;
let ownsTestDatabase = false;

function assertTestDatabase(target: Db): void {
  if (
    target.databaseName !== databaseName ||
    !/^portfolio_test_[a-f0-9]{32}$/.test(
      target.databaseName
    )
  ) {
    throw new Error(
      "Unsafe database cleanup operation."
    );
  }
}

beforeAll(async () => {
  connection = await connectDatabase({
    uri: TEST_URI,
    databaseName,
    serverSelectionTimeoutMS: 5000,
    maxPoolSize: 5,
  });

  db = connection.db;

  assertTestDatabase(db);

  const existingCollections = await db
    .listCollections({}, { nameOnly: true })
    .toArray();

  if (existingCollections.length > 0) {
    throw new Error(
      "Unexpected existing test database."
    );
  }

  ownsTestDatabase = true;

  await ensureDatabase(db);
});

beforeEach(async () => {
  assertTestDatabase(db);

  if (!ownsTestDatabase) {
    throw new Error(
      "Test database ownership not established."
    );
  }

  await getProjectCollection(db).deleteMany({});

  await getContactCollection(db).deleteMany({});
});

afterAll(async () => {
  if (!connection) {
    return;
  }

  try {
    if (ownsTestDatabase) {
      assertTestDatabase(connection.db);

      await connection.db.dropDatabase();
    }
  } finally {
    await connection.client.close();
  }
});


const projectOne: Project = {
  id: 1,
  title: "Test Angular Project",
  description: "A fictional Angular project.",
  technologies: ["Angular", "TypeScript"],
  highlights: ["Reusable components"],
};

const projectTwo: Project = {
  id: 2,
  title: "Test React Project",
  description: "A fictional React project.",
  technologies: ["React", "TypeScript"],
  highlights: ["Custom hooks"],
};

const contactValues = {
  name: "Alex Example",
  email: "alex@example.com",
  message: "This is a fictional integration test enquiry.",
};

function createTestApp() {
  return createApp({
    contactRepository:
      createMongoContactRepository(
        getContactCollection(db)
      ),

    projectRepository:
      createMongoProjectRepository(
        getProjectCollection(db)
      ),
  });
}


describe("MongoDB project seeding", () => {
  it("seeds projects without creating duplicates", async () => {
    const collection = getProjectCollection(db);

    const first = await seedProjects(
      collection,
      [projectOne, projectTwo]
    );

    expect(first.inserted).toBe(2);

    const second = await seedProjects(
      collection,
      [projectOne, projectTwo]
    );

    expect(second).toEqual({
      total: 2,
      inserted: 0,
      matched: 2,
      modified: 0,
    });

    expect(
      await collection.countDocuments({})
    ).toBe(2);
  });

  it("updates existing seeded projects", async () => {
    const collection = getProjectCollection(db);

    await seedProjects(collection, [projectOne]);

    const original = await collection.findOne({
      id: 1,
    });

    expect(original).not.toBeNull();

    const result = await seedProjects(
      collection,
      [
        {
          ...projectOne,
          title: "Updated Test Project",
        },
      ]
    );

    const updated = await collection.findOne({
      id: 1,
    });

    expect(result.inserted).toBe(0);
    expect(result.modified).toBe(1);

    expect(updated?.title)
      .toBe("Updated Test Project");

    expect(updated?._id)
      .toEqual(original?._id);

    expect(
      await collection.countDocuments({})
    ).toBe(1);
  });
});

describe("MongoDB project APIs", () => {
  it("returns projects in ascending ID order", async () => {
    await seedProjects(
      getProjectCollection(db),
      [projectTwo, projectOne]
    );

    const response = await request(createTestApp())
      .get("/api/projects");

    expect(response.status).toBe(200);

    expect(response.body).toEqual([
      projectOne,
      projectTwo,
    ]);
  });

  it("returns one project without internal fields", async () => {
    await seedProjects(
      getProjectCollection(db),
      [projectTwo]
    );

    const response = await request(createTestApp())
      .get("/api/projects/2");

    expect(response.status).toBe(200);
    expect(response.body).toEqual(projectTwo);

    expect(response.body)
      .not.toHaveProperty("_id");
  });

  it("returns 404 for a missing project", async () => {
    const response = await request(createTestApp())
      .get("/api/projects/999");

    expect(response.status).toBe(404);
  });

  it("returns 400 for an invalid project ID", async () => {
    const response = await request(createTestApp())
      .get("/api/projects/abc");

    expect(response.status).toBe(400);
  });

  it("returns an empty array for an empty collection", async () => {
    const response = await request(createTestApp())
      .get("/api/projects");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });
});


describe("MongoDB contact API", () => {
  it("persists a valid contact submission", async () => {
    const response = await request(createTestApp())
      .post("/api/contact")
      .send(contactValues);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);

    const submissionId: unknown =
      response.body.submissionId;

    if (typeof submissionId !== "string") {
      throw new Error(
        "Missing submission identifier."
      );
    }

    expect(submissionId).not.toBe("");

    const collection = getContactCollection(db);

    const document = await collection.findOne({
      id: submissionId,
    });

    expect(document).toMatchObject({
      ...contactValues,
      id: submissionId,
    });

    expect(document?.createdAt)
      .toBeInstanceOf(Date);

    expect(
      await collection.countDocuments({})
    ).toBe(1);
  });

  it("replays idempotent submissions and rejects conflicting reuse", async () => {
    const app = createTestApp();
    const first = await request(app)
      .post("/api/contact")
      .set("Idempotency-Key", "mongo-retry-key")
      .send(contactValues)
      .expect(201);
    const replay = await request(app)
      .post("/api/contact")
      .set("Idempotency-Key", "mongo-retry-key")
      .send(contactValues)
      .expect(200);

    expect(replay.body).toEqual(first.body);

    await request(app)
      .post("/api/contact")
      .set("Idempotency-Key", "mongo-retry-key")
      .send({
        ...contactValues,
        message: "A different enquiry message.",
      })
      .expect(409);

    const collection = getContactCollection(db);
    expect(await collection.countDocuments({})).toBe(1);
    expect(
      await collection.findOne({
        idempotencyKey: "mongo-retry-key",
      }),
    ).toMatchObject({
      id: first.body.submissionId,
      ...contactValues,
      idempotencyKey: "mongo-retry-key",
    });
  });

  it("persists only one submission for concurrent HTTP retries", async () => {
    const app = createTestApp();
    const contactCollection = getContactCollection(db);
    const key = "concurrent-http-retry";
    const values = {
      name: "Alex Example",
      email: "alex@example.com",
      message: "This is a fictional concurrent enquiry.",
    };

    const responses = await Promise.all(
      Array.from({ length: 2 }, () =>
        request(app)
          .post("/api/contact")
          .set("Idempotency-Key", key)
          .send(values),
      ),
    );

    expect(
      responses
        .map((response) => response.status)
        .sort((a, b) => a - b),
    ).toEqual([200, 201]);

    expect(responses[0]?.body.success).toBe(true);
    expect(responses[1]?.body.success).toBe(true);
    expect(responses[0]?.body.submissionId).toBe(
      responses[1]?.body.submissionId,
    );

    const persisted = await contactCollection
      .find({ idempotencyKey: key })
      .toArray();

    expect(persisted).toHaveLength(1);
    expect(persisted[0]).toMatchObject({
      ...values,
      id: responses[0]?.body.submissionId,
      idempotencyKey: key,
    });
  });

  it("does not persist invalid contact requests", async () => {
    const response = await request(createTestApp())
      .post("/api/contact")
      .send({
        ...contactValues,
        email: "invalid-email",
      });

    expect(response.status).toBe(400);

    expect(
      await getContactCollection(db)
        .countDocuments({})
    ).toBe(0);
  });
});


describe("MongoDB database constraints", () => {
  it("rejects duplicate project IDs", async () => {
    const collection = getProjectCollection(db);

    await collection.insertOne({
      ...projectOne,
    });

    await expect(
      collection.insertOne({
        ...projectOne,
        title: "Duplicate project",
      })
    ).rejects.toMatchObject({
      code: 11000,
    });

    expect(
      await collection.countDocuments({})
    ).toBe(1);
  });

  it("rejects duplicate contact IDs", async () => {
    const repository =
      createMongoContactRepository(
        getContactCollection(db)
      );

    const submission = {
      ...contactValues,
      id: randomUUID(),
      createdAt: new Date().toISOString(),
    };

    await repository.save(submission);

    await expect(
      repository.save(submission)
    ).rejects.toMatchObject({
      code: 11000,
    });

    expect(
      await getContactCollection(db)
        .countDocuments({})
    ).toBe(1);
  });

  it("rejects an invalid contact timestamp", async () => {
    const collection = db.collection<Document>(
      "contact_submissions"
    );

    await expect(
      collection.insertOne({
        ...contactValues,
        id: randomUUID(),
        createdAt: "invalid-timestamp",
      })
    ).rejects.toMatchObject({
      code: 121,
    });

    expect(
      await collection.countDocuments({})
    ).toBe(0);
  });

  it("rejects invalid project documents", async () => {
    const collection = db.collection<Document>(
      "projects"
    );

    await expect(
      collection.insertOne({
        ...projectOne,
        technologies: "Angular",
      })
    ).rejects.toMatchObject({
      code: 121,
    });

    expect(
      await collection.countDocuments({})
    ).toBe(0);
  });
});


describe("MongoDB repository pagination", () => {
  const projectThree: Project = {
    id: 3,
    title: "React.js Portfolio",
    description: "A personal portfolio.",
    technologies: ["React", "TypeScript"],
    highlights: ["Pagination"],
  };

  const projectFour: Project = {
    id: 4,
    title: "ReactXjs Dashboard",
    description: "A fictional dashboard.",
    technologies: ["React"],
    highlights: ["Reusable components"],
  };

  const paginationProjects: Project[] = [
    projectThree,
    projectOne,
    projectFour,
    projectTwo,
  ];

  const defaultQuery: ProjectPageQuery = {
    page: 1,
    pageSize: 10,
    search: "",
    technology: "All",
  };

  beforeEach(async () => {
    await seedProjects(
      getProjectCollection(db),
      paginationProjects,
    );
  });

  function createRepository() {
    return createMongoProjectRepository(
      getProjectCollection(db),
    );
  }

  it("returns the first page in ascending ID order", async () => {
    const result =
      await createRepository().findPage({
        ...defaultQuery,
        pageSize: 2,
      });

    expect(
      result.items.map((project) => project.id),
    ).toEqual([1, 2]);

    expect(result.total).toBe(4);
  });

  it("returns the second page", async () => {
    const result =
      await createRepository().findPage({
        ...defaultQuery,
        page: 2,
        pageSize: 2,
      });

    expect(
      result.items.map((project) => project.id),
    ).toEqual([3, 4]);

    expect(result.total).toBe(4);
  });

  it("filters projects by technology", async () => {
    const result =
      await createRepository().findPage({
        ...defaultQuery,
        technology: "React",
        pageSize: 2,
      });

    expect(
      result.items.map((project) => project.id),
    ).toEqual([2, 3]);

    expect(result.total).toBe(3);
  });

  it("performs case-insensitive search", async () => {
    const result =
      await createRepository().findPage({
        ...defaultQuery,
        search: "PORTFOLIO",
      });

    expect(
      result.items.map((project) => project.id),
    ).toEqual([3]);

    expect(result.total).toBe(1);
  });

  it("treats regex metacharacters literally", async () => {
    const result =
      await createRepository().findPage({
        ...defaultQuery,
        search: "React.js",
      });

    expect(
      result.items.map((project) => project.id),
    ).toEqual([3]);

    expect(result.total).toBe(1);
  });

  it("does not treat wildcard text as a wildcard", async () => {
    await expect(
      createRepository().findPage({
        ...defaultQuery,
        search: ".*",
      }),
    ).resolves.toEqual({
      items: [],
      total: 0,
    });
  });

  it("returns no results for conflicting filters", async () => {
    await expect(
      createRepository().findPage({
        ...defaultQuery,
        technology: "Angular",
        search: "portfolio",
      }),
    ).resolves.toEqual({
      items: [],
      total: 0,
    });
  });

  it("returns an empty out-of-range page", async () => {
    await expect(
      createRepository().findPage({
        ...defaultQuery,
        page: 100,
      }),
    ).resolves.toEqual({
      items: [],
      total: 4,
    });
  });

  const parityQueries: ProjectPageQuery[] = [
    defaultQuery,

    {
      ...defaultQuery,
      page: 2,
      pageSize: 2,
    },

    {
      ...defaultQuery,
      technology: "React",
    },

    {
      ...defaultQuery,
      search: "TypeScript",
    },

    {
      ...defaultQuery,
      search: "React.js",
    },

    {
      ...defaultQuery,
      technology: "React",
      search: "portfolio",
    },

    {
      ...defaultQuery,
      search: "Nonexistent project",
    },

    {
      ...defaultQuery,
      page: 100,
    },
  ];

  it.each(parityQueries)(
    "matches in-memory results for %j",
    async (query) => {
      const mongoRepository =
        createRepository();

      const memoryRepository =
        createInMemoryProjectRepository(
          paginationProjects,
        );

      const [mongoResult, memoryResult] =
        await Promise.all([
          mongoRepository.findPage(query),
          memoryRepository.findPage(query),
        ]);

      expect(mongoResult).toEqual(
        memoryResult,
      );
    },
  );
});


describe("MongoDB paginated project API", () => {
  const thirdProject: Project = {
    id: 3,
    title: "React.js Portfolio",
    description: "Personal developer portfolio.",
    technologies: ["React", "TypeScript"],
    highlights: ["Pagination"],
  };

  beforeEach(async () => {
    await seedProjects(
      getProjectCollection(db),
      [
        thirdProject,
        projectTwo,
        projectOne,
      ],
    );
  });

  it("returns the first paginated database result", async () => {
    const response = await request(
      createTestApp(),
    )
      .get("/api/projects/page")
      .query({
        page: 1,
        pageSize: 2,
      })
      .expect(200);

    expect(response.body.items).toEqual([
      projectOne,
      projectTwo,
    ]);

    expect(response.body.pagination).toEqual({
      page: 1,
      pageSize: 2,
      total: 3,
      totalPages: 2,
      hasNextPage: true,
      hasPreviousPage: false,
    });
  });

  it("returns the partial final database page", async () => {
    const response = await request(
      createTestApp(),
    )
      .get("/api/projects/page")
      .query({
        page: 2,
        pageSize: 2,
      })
      .expect(200);

    expect(response.body.items).toEqual([
      thirdProject,
    ]);

    expect(response.body.pagination).toEqual({
      page: 2,
      pageSize: 2,
      total: 3,
      totalPages: 2,
      hasNextPage: false,
      hasPreviousPage: true,
    });
  });

  it("applies database technology filtering", async () => {
    const response = await request(
      createTestApp(),
    )
      .get("/api/projects/page")
      .query({
        technology: "React",
        pageSize: 1,
      })
      .expect(200);

    expect(response.body.items).toEqual([
      projectTwo,
    ]);

    expect(response.body.pagination.total)
      .toBe(2);

    expect(response.body.pagination.totalPages)
      .toBe(2);
  });

  it("applies database search and technology together", async () => {
    const response = await request(
      createTestApp(),
    )
      .get("/api/projects/page")
      .query({
        technology: "React",
        search: "PORTFOLIO",
      })
      .expect(200);

    expect(response.body.items).toEqual([
      thirdProject,
    ]);

    expect(response.body.pagination.total)
      .toBe(1);
  });

  it("does not expose internal MongoDB fields", async () => {
    const response = await request(
      createTestApp(),
    )
      .get("/api/projects/page")
      .expect(200);

    for (const item of response.body.items) {
      expect(item).not.toHaveProperty("_id");
    }
  });

  it("rejects invalid query parameters", async () => {
    const response = await request(
      createTestApp(),
    )
      .get("/api/projects/page?page=0")
      .expect(400);

    expect(response.body.code)
      .toBe("VALIDATION_ERROR");

    expect(response.body.errors.page)
      .toEqual(expect.any(String));
  });

  it("returns a successful empty database result", async () => {
    const response = await request(
      createTestApp(),
    )
      .get("/api/projects/page")
      .query({
        search: "nonexistent-project",
      })
      .expect(200);

    expect(response.body.items)
      .toEqual([]);

    expect(response.body.pagination.total)
      .toBe(0);

    expect(response.body.pagination.totalPages)
      .toBe(0);
  });

  it("supports conditional database-backed requests", async () => {
    const app = createTestApp();

    const initial = await request(app)
      .get("/api/projects/page")
      .expect(200);

    expect(initial.headers.etag)
      .toBeTruthy();

    const response = await request(app)
      .get("/api/projects/page")
      .set(
        "If-None-Match",
        initial.headers.etag,
      )
      .expect(304);

    expect(response.text).toBe("");
  });
});
