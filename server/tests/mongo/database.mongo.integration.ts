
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

