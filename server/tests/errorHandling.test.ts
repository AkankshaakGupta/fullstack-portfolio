
import {
  describe,
  it,
  expect,
  vi,
} from "vitest";

import request from "supertest";

import { createApp } from "../src/app.js";

import {
  loadAppConfig,
} from "../src/config/appConfig.js";

import type {
  ContactRepository,
} from "../src/repositories/contactRepository.js";

import type {
  ProjectRepository,
} from "../src/repositories/projectRepository.js";

function createFixture() {
  const save =
    vi.fn<ContactRepository["save"]>()
      .mockImplementation(async (submission) => ({
        submissionId: submission.id,
        replayed: false,
      }));

  const findAll =
    vi.fn<ProjectRepository["findAll"]>()
      .mockResolvedValue([]);

  const findById =
    vi.fn<ProjectRepository["findById"]>()
      .mockResolvedValue(null);

  const findPage =
    vi.fn<ProjectRepository["findPage"]>()
      .mockResolvedValue({ items: [], total: 0 });

  const app = createApp({
    config: loadAppConfig({
      NODE_ENV: "test",
    }),

    contactRepository: { save },

    projectRepository: {
      findAll,
      findById,
      findPage,
    },
  });

  return { app, save, findAll, findById };
}

describe("Request correlation", () => {
  it("generates a request ID", async () => {
    const { app } = createFixture();

    const response = await request(app)
      .get("/api/health");

    expect(response.status).toBe(200);

    expect(
      response.headers["x-request-id"]
    ).toMatch(
      /^[a-f0-9-]{36}$/i
    );
  });

  it("generates different IDs for different requests", async () => {
    const { app } = createFixture();

    const first = await request(app)
      .get("/api/health");

    const second = await request(app)
      .get("/api/health");

    expect(
      first.headers["x-request-id"]
    ).not.toBe(
      second.headers["x-request-id"]
    );
  });

  it("does not trust a client-supplied request ID", async () => {
    const { app } = createFixture();

    const response = await request(app)
      .get("/api/health")
      .set("X-Request-Id", "client-reference");

    expect(
      response.headers["x-request-id"]
    ).not.toBe("client-reference");
  });
});

describe("Centralized error handling", () => {
  it("returns a safe project query error", async () => {
    const { app, findAll } = createFixture();

    findAll.mockRejectedValue(
      new Error("Fictional internal database details")
    );

    const response = await request(app)
      .get("/api/projects");

    expect(response.status).toBe(500);

    expect(response.body).toEqual({
      message: "Unable to load projects.",
    });

    expect(response.text).not.toContain(
      "Fictional internal database details"
    );

    expect(
      response.headers["x-request-id"]
    ).toBeDefined();
  });

  it("preserves malformed JSON handling", async () => {
    const { app, save } = createFixture();

    const response = await request(app)
      .post("/api/contact")
      .set("Content-Type", "application/json")
      .send('{"name":');

    expect(response.status).toBe(400);

    expect(
      response.headers["x-request-id"]
    ).toBeDefined();

    expect(save).not.toHaveBeenCalled();
  });

  it("protects internal persistence details", async () => {
    const { app, save } = createFixture();

    save.mockRejectedValue(
      new Error("FICTIONAL_INTERNAL_DETAIL")
    );

    const response = await request(app)
      .post("/api/contact")
      .send({
        name: "Alex Example",
        email: "alex@example.com",
        message: "This is a fictional test enquiry.",
      });

    expect(response.status).toBe(500);

    expect(response.body.success).toBe(false);

    expect(response.body.code)
      .toBe("SERVER_ERROR");

    expect(response.text).not.toContain(
      "FICTIONAL_INTERNAL_DETAIL"
    );
  });
});

describe("Secure request logging", () => {
  it("logs safe request metadata", async () => {
    const { app } = createFixture();

    const spy = vi
      .spyOn(console, "info")
      .mockImplementation(() => {});

    try {
      const response = await request(app)
        .get("/api/health");

      const entries = spy.mock.calls
        .map(([value]) =>
          JSON.parse(String(value))
        );

      expect(entries).toContainEqual(
        expect.objectContaining({
          event: "request_completed",
          requestId:
            response.headers["x-request-id"],
          endpoint: "health",
          statusCode: 200,
        })
      );
    } finally {
      spy.mockRestore();
    }
  });

  it("does not log private request data or raw errors", async () => {
    const { app, save } = createFixture();

    save.mockRejectedValue(
      new Error("FICTIONAL_PRIVATE_ERROR")
    );

    const infoSpy = vi
      .spyOn(console, "info")
      .mockImplementation(() => {});

    const errorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    try {
      const response = await request(app)
        .post("/api/contact")
        .send({
          name: "Alex Example",
          email: "private@example.com",
          message: "FICTIONAL_PRIVATE_MESSAGE",
        });

      expect(response.status).toBe(500);

      const output = JSON.stringify([
        ...infoSpy.mock.calls,
        ...errorSpy.mock.calls,
      ]);

      expect(output).not.toContain(
        "private@example.com"
      );

      expect(output).not.toContain(
        "FICTIONAL_PRIVATE_MESSAGE"
      );

      expect(output).not.toContain(
        "FICTIONAL_PRIVATE_ERROR"
      );

      expect(output).toContain(
        response.headers["x-request-id"]
      );
    } finally {
      infoSpy.mockRestore();
      errorSpy.mockRestore();
    }
  });
});
