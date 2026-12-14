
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

const origin = "http://localhost:5173";

const validContact = {
  name: "Alex Example",
  email: "alex@example.com",
  message: "This is a fictional test enquiry.",
};

function createFixture() {
  let shuttingDown = false;

  const save = vi
    .fn<ContactRepository["save"]>()
    .mockImplementation(async (submission) => ({
      submissionId: submission.id,
      replayed: false,
    }));

  const findAll = vi
    .fn<ProjectRepository["findAll"]>()
    .mockResolvedValue([]);

  const findById = vi
    .fn<ProjectRepository["findById"]>()
    .mockResolvedValue(null);

  const findPage =
    vi.fn<ProjectRepository["findPage"]>()
      .mockResolvedValue({ items: [], total: 0 });

  const readinessCheck = vi.fn(
    async () => true
  );

  const app = createApp({
    config: {
      ...loadAppConfig({
        NODE_ENV: "test",
        CORS_ALLOWED_ORIGINS: origin,
      }),

      rateLimits: {
        projects: {
          windowMs: 60_000,
          limit: 3,
        },
        contact: {
          windowMs: 60_000,
          limit: 1,
        },
      },
    },

    contactRepository: { save },

    projectRepository: {
      findAll,
      findById,
      findPage,
    },

    readinessCheck,

    isShuttingDown: () => shuttingDown,
  });

  return {
    app,
    save,
    findAll,
    findById,
    readinessCheck,

    beginShutdown() {
      shuttingDown = true;
    },
  };
}

describe("Combined security protections", () => {
  it("preserves security protections on malformed JSON",
    async () => {
      const { app, save } = createFixture();

      const response = await request(app)
        .post("/api/contact")
        .set("Origin", origin)
        .set("Content-Type", "application/json")
        .send('{"name":');

      expect(response.status).toBe(400);

      expect(
        response.headers["x-content-type-options"]
      ).toBe("nosniff");

      expect(
        response.headers["access-control-allow-origin"]
      ).toBe(origin);

      expect(
        response.headers["x-request-id"]
      ).toBeDefined();

      expect(save).not.toHaveBeenCalled();

      const next = await request(app)
        .post("/api/contact")
        .send(validContact);

      expect(next.status).toBe(429);

      expect(save).not.toHaveBeenCalled();
    }
  );

  it("rejects oversized request bodies before persistence",
    async () => {
      const { app, save } = createFixture();

      const response = await request(app)
        .post("/api/contact")
        .set("Origin", origin)
        .send({
          ...validContact,
          message: "a".repeat(20_000),
        });

      expect(response.status).toBe(413);

      expect(
        response.headers["x-request-id"]
      ).toBeDefined();

      expect(
        response.headers["x-frame-options"]
      ).toBe("DENY");

      expect(save).not.toHaveBeenCalled();
    }
  );

  it("preserves preflight and rate-limit behavior",
    async () => {
      const { app, save } = createFixture();

      const preflight = await request(app)
        .options("/api/contact")
        .set("Origin", origin)
        .set(
          "Access-Control-Request-Method",
          "POST"
        )
        .set(
          "Access-Control-Request-Headers",
          "content-type"
        );

      expect(preflight.status).toBe(204);

      expect(
        preflight.headers["x-request-id"]
      ).toBeDefined();

      const accepted = await request(app)
        .post("/api/contact")
        .set("Origin", origin)
        .send(validContact);

      expect(accepted.status).toBe(201);

      const blocked = await request(app)
        .post("/api/contact")
        .set("Origin", origin)
        .send(validContact);

      expect(blocked.status).toBe(429);

      expect(blocked.body.code)
        .toBe("RATE_LIMITED");

      expect(
        blocked.headers["retry-after"]
      ).toBeDefined();

      expect(
        blocked.headers["access-control-allow-origin"]
      ).toBe(origin);

      expect(
        blocked.headers["access-control-expose-headers"]
          .toLowerCase()
      ).toContain("x-request-id");

      expect(
        blocked.headers["x-content-type-options"]
      ).toBe("nosniff");

      expect(
        blocked.headers["x-request-id"]
      ).toBeDefined();

      expect(save).toHaveBeenCalledTimes(1);
    }
  );

  it("protects infrastructure error responses",
    async () => {
      const { app, findAll } = createFixture();

      findAll.mockRejectedValue(
        new Error("FICTIONAL_INTERNAL_DETAIL")
      );

      const response = await request(app)
        .get("/api/projects")
        .set("Origin", origin);

      expect(response.status).toBe(500);

      expect(response.text).not.toContain(
        "FICTIONAL_INTERNAL_DETAIL"
      );

      expect(
        response.headers["x-request-id"]
      ).toBeDefined();

      expect(
        response.headers["content-security-policy"]
      ).toBeDefined();

      expect(
        response.headers["access-control-allow-origin"]
      ).toBe(origin);
    }
  );

  it("blocks new persistence operations during shutdown",
    async () => {
      const fixture = createFixture();

      const ready = await request(fixture.app)
        .get("/api/health/ready");

      expect(ready.status).toBe(200);

      fixture.beginShutdown();

      const unavailable = await request(fixture.app)
        .get("/api/health/ready");

      expect(unavailable.status).toBe(503);

      const contact = await request(fixture.app)
        .post("/api/contact")
        .send(validContact);

      expect(contact.status).toBe(503);

      expect(contact.body.code)
        .toBe("SERVER_ERROR");

      expect(
        fixture.save
      ).not.toHaveBeenCalled();

      const health = await request(fixture.app)
        .get("/api/health");

      expect(health.status).toBe(200);
    }
  );
});