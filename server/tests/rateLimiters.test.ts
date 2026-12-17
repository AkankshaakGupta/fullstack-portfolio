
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

const allowedOrigin = "http://localhost:5173";

const validContact = {
  name: "Alex Example",
  email: "alex@example.com",
  message: "This is a fictional test enquiry.",
};

function createFixture() {
  const save =
    vi.fn<ContactRepository["save"]>()
      .mockImplementation(async (submission) => ({
        submissionId: submission.id,
        replayed: false,
      }));

  const app = createApp({
    config: {
      ...loadAppConfig({
        NODE_ENV: "test",
        CORS_ALLOWED_ORIGINS: allowedOrigin,
      }),

      rateLimits: {
        projects: {
          windowMs: 60000,
          limit: 2,
        },

        contact: {
          windowMs: 60000,
          limit: 1,
        },
      },
    },

    contactRepository: { save },
  });

  return { app, save };
}

describe("API rate limiting", () => {
  it("allows requests within the project quota", async () => {
    const { app } = createFixture();

    const response = await request(app)
      .get("/api/projects");

    expect(response.status).toBe(200);

    expect(
      response.headers["ratelimit"]
    ).toBeDefined();
  });

  it("rejects requests exceeding the project quota", async () => {
    const { app } = createFixture();

    await request(app).get("/api/projects");
    await request(app).get("/api/projects");

    const response = await request(app)
      .get("/api/projects");

    expect(response.status).toBe(429);

    expect(
      Number(response.headers["retry-after"])
    ).toBeGreaterThan(0);
  });

  it("blocks excess contact submissions before persistence", async () => {
    const { app, save } = createFixture();

    const first = await request(app)
      .post("/api/contact")
      .send(validContact);

    expect(first.status).toBe(201);

    const second = await request(app)
      .post("/api/contact")
      .send(validContact);

    expect(second.status).toBe(429);

    expect(second.body).toMatchObject({
      success: false,
      code: "RATE_LIMITED",
    });

    expect(save).toHaveBeenCalledTimes(1);
  });

  it("counts invalid contact requests", async () => {
    const { app, save } = createFixture();

    const invalid = await request(app)
      .post("/api/contact")
      .send({
        ...validContact,
        email: "invalid-email",
      });

    expect(invalid.status).toBe(400);

    const next = await request(app)
      .post("/api/contact")
      .send(validContact);

    expect(next.status).toBe(429);

    expect(save).not.toHaveBeenCalled();
  });

  it("maintains independent endpoint quotas", async () => {
    const { app } = createFixture();

    await request(app)
      .post("/api/contact")
      .send(validContact);

    const blocked = await request(app)
      .post("/api/contact")
      .send(validContact);

    expect(blocked.status).toBe(429);

    const projects = await request(app)
      .get("/api/projects");

    expect(projects.status).toBe(200);
  });

  it("does not count permitted preflight requests", async () => {
    const { app, save } = createFixture();

    const preflight = await request(app)
      .options("/api/contact")
      .set("Origin", allowedOrigin)
      .set(
        "Access-Control-Request-Method",
        "POST"
      )
      .set(
        "Access-Control-Request-Headers",
        "content-type"
      );

    expect(preflight.status).toBe(204);

    const response = await request(app)
      .post("/api/contact")
      .set("Origin", allowedOrigin)
      .send(validContact);

    expect(response.status).toBe(201);

    expect(save).toHaveBeenCalledTimes(1);
  });

  it("preserves security headers on blocked requests", async () => {
    const { app } = createFixture();

    await request(app)
      .post("/api/contact")
      .send(validContact);

    const response = await request(app)
      .post("/api/contact")
      .set("Origin", allowedOrigin)
      .send(validContact);

    expect(response.status).toBe(429);

    expect(
      response.headers["x-content-type-options"]
    ).toBe("nosniff");

    expect(
      response.headers["access-control-allow-origin"]
    ).toBe(allowedOrigin);
  });
});


describe("Reverse proxy configuration", () => {
  it("disables proxy trust by default", () => {
    const app = createApp({
      config: loadAppConfig({
        NODE_ENV: "test",
      }),
    });

    expect(app.get("trust proxy")).toBe(false);
  });

  it("applies an explicit proxy configuration", () => {
    const app = createApp({
      config: loadAppConfig({
        NODE_ENV: "test",
        TRUST_PROXY_HOPS: "1",
      }),
    });

    expect(app.get("trust proxy")).toBe(1);
  });
});
