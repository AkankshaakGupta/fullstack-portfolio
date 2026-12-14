
import {
  describe,
  it,
  expect,
  vi,
} from "vitest";

import request from "supertest";

import {
  mkdtemp,
  readFile,
  readdir,
  rm,
} from "node:fs/promises";

import { tmpdir } from "node:os";
import { join } from "node:path";

import { createApp } from "../src/app.js";

import {
  createFileContactRepository,
} from "../src/repositories/contactRepository.js";

import type {
  ContactRepository,
} from "../src/repositories/contactRepository.js";

import type {
  ContactValues,
} from "../src/models/contact.js";

const validValues: ContactValues = {
  name: "Alex Example",
  email: "alex@example.com",
  message: "This is a sample enquiry.",
};

function createTestApp() {
  const save = vi
    .fn<ContactRepository["save"]>()
    .mockImplementation(async (submission) => ({
      submissionId: submission.id,
      replayed: false,
    }));

  const contactRepository: ContactRepository = {
    save,
  };

  const app = createApp({
    contactRepository,
  });

  return {
    app,
    save,
  };
}

describe("GET /api/health", () => {
  it("returns a successful JSON health response", async () => {
    const { app, save } = createTestApp();

    const response = await request(app)
      .get("/api/health")
      .expect("Content-Type", /json/)
      .expect(200);

    expect(response.body).toMatchObject({
      status: "success",
      message: expect.any(String),
    });

    expect(save).not.toHaveBeenCalled();
  });
});

describe("Projects API", () => {
  it("returns the project collection", async () => {
    const { app, save } = createTestApp();

    const response = await request(app)
      .get("/api/projects")
      .expect("Content-Type", /json/)
      .expect(200);

    expect(Array.isArray(response.body))
      .toBe(true);

    expect(response.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: 1 }),
        expect.objectContaining({ id: 2 }),
        expect.objectContaining({ id: 3 }),
      ])
    );

    expect(save).not.toHaveBeenCalled();
  });

  it("returns complete project details", async () => {
    const { app } = createTestApp();

    const response = await request(app)
      .get("/api/projects/2")
      .expect("Content-Type", /json/)
      .expect(200);

    expect(response.body).toMatchObject({
      id: 2,
      title: expect.any(String),
      description: expect.any(String),
      technologies: expect.any(Array),
      highlights: expect.any(Array),
    });
  });

  it("returns HTTP 404 for a missing project", async () => {
    const { app } = createTestApp();

    const response = await request(app)
      .get("/api/projects/99")
      .expect("Content-Type", /json/)
      .expect(404);

    expect(response.body).toEqual({
      message: "Project not found",
    });
  });

  it.each([
    "abc",
    "0",
    "-1",
    "01",
    "9007199254740992",
  ])(
    "returns HTTP 400 for invalid project ID: %s",
    async (id) => {
      const { app } = createTestApp();

      const response = await request(app)
        .get(`/api/projects/${id}`)
        .expect("Content-Type", /json/)
        .expect(400);

      expect(response.body).toEqual({
        message: "Invalid project ID",
      });
    }
  );
});

describe("POST /api/contact — success", () => {
  it("creates a submission and persists normalized values", async () => {
    const { app, save } = createTestApp();

    const response = await request(app)
      .post("/api/contact")
      .send({
        name: "  Alex Example  ",
        email: "  alex@example.com  ",
        message: "  This is a sample enquiry.  ",
      })
      .expect("Content-Type", /json/)
      .expect(201);

    expect(response.body).toEqual({
      success: true,
      message: "Your enquiry has been received.",
      submissionId: expect.any(String),
    });

    expect(save).toHaveBeenCalledTimes(1);

    expect(save).toHaveBeenCalledWith({
      ...validValues,
      id: response.body.submissionId,
      createdAt: expect.any(String),
    });

    expect(response.body.submissionId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    );
  });

  it("replays a keyed submission and rejects a different payload", async () => {
    const testRoot = await mkdtemp(
      join(tmpdir(), "portfolio-contact-idempotency-"),
    );
    const storageDir = join(testRoot, "contact-submissions");

    try {
      const app = createApp({
        contactRepository:
          createFileContactRepository(storageDir),
      });

      const first = await request(app)
        .post("/api/contact")
        .set("Idempotency-Key", "retry-key")
        .send(validValues)
        .expect(201);
      const replay = await request(app)
        .post("/api/contact")
        .set("Idempotency-Key", "retry-key")
        .send({
          name: `  ${validValues.name}  `,
          email: `  ${validValues.email}  `,
          message: `  ${validValues.message}  `,
        })
        .expect(200);

      expect(replay.body).toEqual(first.body);

      const conflict = await request(app)
        .post("/api/contact")
        .set("Idempotency-Key", "retry-key")
        .send({
          ...validValues,
          message: "A different enquiry message.",
        })
        .expect(409);

      expect(conflict.body).toEqual({
        success: false,
        code: "IDEMPOTENCY_CONFLICT",
        message:
          "This idempotency key was already used for different contact values.",
      });
      expect((await readdir(storageDir))).toHaveLength(1);
    } finally {
      await rm(testRoot, { recursive: true, force: true });
    }
  });
});

describe("POST /api/contact — validation errors", () => {
  it("rejects malformed idempotency keys", async () => {
    const { app, save } = createTestApp();

    const response = await request(app)
      .post("/api/contact")
      .set("Idempotency-Key", "key with spaces")
      .send(validValues)
      .expect(400);

    expect(response.body).toEqual({
      success: false,
      code: "INVALID_IDEMPOTENCY_KEY",
      message:
        "Idempotency-Key must contain 1 to 128 URL-safe characters.",
    });
    expect(save).not.toHaveBeenCalled();
  });

  it("rejects keys longer than 128 characters", async () => {
    const { app, save } = createTestApp();

    await request(app)
      .post("/api/contact")
      .set("Idempotency-Key", "a".repeat(129))
      .send(validValues)
      .expect(400);

    expect(save).not.toHaveBeenCalled();
  });

  it("rejects invalid field values", async () => {
    const { app, save } = createTestApp();

    const response = await request(app)
      .post("/api/contact")
      .send({
        name: "",
        email: "invalid-email",
        message: "Hi",
      })
      .expect("Content-Type", /json/)
      .expect(400);

    expect(response.body).toEqual({
      success: false,
      code: "VALIDATION_ERROR",
      message: "Please correct the highlighted fields.",

      errors: {
        name: "Name is required.",
        email: "Enter a valid email address.",
        message: "Message must contain at least 10 characters.",
      },
    });

    expect(save).not.toHaveBeenCalled();
  });

  it("rejects missing fields", async () => {
    const { app, save } = createTestApp();

    const response = await request(app)
      .post("/api/contact")
      .send({})
      .expect(400);

    expect(response.body).toMatchObject({
      success: false,
      code: "VALIDATION_ERROR",

      errors: {
        name: "Name must be a string.",
        email: "Email must be a string.",
        message: "Message must be a string.",
      },
    });

    expect(save).not.toHaveBeenCalled();
  });

  it("rejects an array instead of a request object", async () => {
    const { app, save } = createTestApp();

    const response = await request(app)
      .post("/api/contact")
      .set("Content-Type", "application/json")
      .send("[]")
      .expect(400);

    expect(response.body).toEqual({
      success: false,
      code: "VALIDATION_ERROR",
      message: "A JSON object is required.",
      errors: {},
    });

    expect(save).not.toHaveBeenCalled();
  });
});

describe("POST /api/contact — request parsing", () => {
  it("returns HTTP 400 for malformed JSON", async () => {
    const { app, save } = createTestApp();

    const response = await request(app)
      .post("/api/contact")
      .set("Content-Type", "application/json")
      .send("{")
      .expect("Content-Type", /json/)
      .expect(400);

    expect(response.body).toEqual({
      success: false,
      code: "VALIDATION_ERROR",
      message: "Invalid JSON request body.",
      errors: {},
    });

    expect(save).not.toHaveBeenCalled();
  });

  it("returns HTTP 413 when the body limit is exceeded", async () => {
    const { app, save } = createTestApp();

    const response = await request(app)
      .post("/api/contact")
      .send({
        ...validValues,
        message: "a".repeat(17000),
      })
      .expect("Content-Type", /json/)
      .expect(413);

    expect(response.body).toEqual({
      success: false,
      code: "VALIDATION_ERROR",
      message: "Request body is too large.",
      errors: {},
    });

    expect(save).not.toHaveBeenCalled();
  });
});

describe("POST /api/contact — persistence failure", () => {
  it("returns a safe HTTP 500 response when storage fails", async () => {
    const { app, save } = createTestApp();

    save.mockRejectedValueOnce(
      new Error("Simulated internal storage failure")
    );

    const response = await request(app)
      .post("/api/contact")
      .send(validValues)
      .expect("Content-Type", /json/)
      .expect(500);

    expect(response.body).toEqual({
      success: false,
      code: "SERVER_ERROR",
      message:
        "Unable to submit your enquiry. Please try again.",
    });

    expect(save).toHaveBeenCalledTimes(1);

    expect(response.text).not.toContain(
      "Simulated internal storage failure"
    );

    expect(response.body)
      .not.toHaveProperty("stack");

    expect(response.body)
      .not.toHaveProperty("submissionId");
  });
});

describe("Unsupported routes and methods", () => {
  it("returns HTTP 404 for an unknown endpoint", async () => {
    const { app, save } = createTestApp();

    await request(app)
      .get("/api/unknown")
      .expect(404);

    expect(save).not.toHaveBeenCalled();
  });

  it("does not allow GET requests to the contact endpoint", async () => {
    const { app, save } = createTestApp();

    await request(app)
      .get("/api/contact")
      .expect(404);

    expect(save).not.toHaveBeenCalled();
  });
});

describe("Contact API — real persistence integration", () => {
  it("persists the HTTP submission into an isolated JSON file", async () => {
    const testRoot = await mkdtemp(
      join(tmpdir(), "portfolio-api-test-")
    );

    const storageDir = join(
      testRoot,
      "contact-submissions"
    );

    try {
      const contactRepository =
        createFileContactRepository(storageDir);

      const app = createApp({
        contactRepository,
      });

      const response = await request(app)
        .post("/api/contact")
        .send({
          name: "  Alex Example  ",
          email: "  alex@example.com  ",
          message: "  This is a sample enquiry.  ",
        })
        .expect("Content-Type", /json/)
        .expect(201);

      const submissionId =
        response.body.submissionId;

      expect(typeof submissionId)
        .toBe("string");

      expect(submissionId).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
      );

      const filePath = join(
        storageDir,
        `${submissionId}.json`
      );

      const content = await readFile(
        filePath,
        "utf8"
      );

      const stored = JSON.parse(content);

      expect(stored).toEqual({
        ...validValues,
        id: submissionId,
        createdAt: expect.any(String),
      });

      expect(
        new Date(stored.createdAt).toISOString()
      ).toBe(stored.createdAt);

      const files = await readdir(storageDir);

      expect(files).toEqual([
        `${submissionId}.json`,
      ]);
    } finally {
      await rm(testRoot, {
        recursive: true,
        force: true,
      });
    }
  });
});
