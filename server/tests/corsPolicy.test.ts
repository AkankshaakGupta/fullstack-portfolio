
import {
  describe,
  it,
  expect,
} from "vitest";

import request from "supertest";

import { createApp } from "../src/app.js";

import {
  loadAppConfig,
} from "../src/config/appConfig.js";

const allowedOrigin = "http://localhost:5173";

function createCorsTestApp() {
  return createApp({
    config: loadAppConfig({
      NODE_ENV: "test",
      CORS_ALLOWED_ORIGINS: allowedOrigin,
    }),
  });
}

describe("CORS middleware", () => {
  it("grants access to an allowed origin", async () => {
    const response = await request(
      createCorsTestApp()
    )
      .get("/api/health")
      .set("Origin", allowedOrigin);

    expect(response.status).toBe(200);

    expect(
      response.headers["access-control-allow-origin"]
    ).toBe(allowedOrigin);

    expect(response.headers.vary)
      .toContain("Origin");
  });

  it("omits permission for an unapproved origin", async () => {
    const response = await request(
      createCorsTestApp()
    )
      .get("/api/health")
      .set("Origin", "https://other.example.com");

    expect(response.status).toBe(200);

    expect(
      response.headers["access-control-allow-origin"]
    ).toBeUndefined();

    expect(response.headers.vary)
      .toContain("Origin");
  });

  it("accepts requests without an Origin header", async () => {
    const response = await request(
      createCorsTestApp()
    ).get("/api/health");

    expect(response.status).toBe(200);

    expect(
      response.headers["access-control-allow-origin"]
    ).toBeUndefined();
  });

  it("handles permitted preflight requests", async () => {
    const response = await request(
      createCorsTestApp()
    )
      .options("/api/contact")
      .set("Origin", allowedOrigin)
      .set("Access-Control-Request-Method", "POST")
      .set(
        "Access-Control-Request-Headers",
        "content-type, idempotency-key"
      );

    expect(response.status).toBe(204);

    expect(
      response.headers["access-control-allow-origin"]
    ).toBe(allowedOrigin);

    expect(
      response.headers["access-control-allow-methods"]
    ).toContain("POST");

    expect(
      response.headers["access-control-allow-headers"]
        .toLowerCase()
    ).toContain("content-type");
    expect(
      response.headers["access-control-allow-headers"]
        .toLowerCase()
    ).toContain("idempotency-key");
  });

  it("does not grant credentialed CORS access", async () => {
    const response = await request(
      createCorsTestApp()
    )
      .get("/api/health")
      .set("Origin", allowedOrigin);

    expect(
      response.headers[
        "access-control-allow-credentials"
      ]
    ).toBeUndefined();
  });

  it("includes CORS permission on API errors", async () => {
    const response = await request(
      createCorsTestApp()
    )
      .get("/api/projects/abc")
      .set("Origin", allowedOrigin);

    expect(response.status).toBe(400);

    expect(
      response.headers["access-control-allow-origin"]
    ).toBe(allowedOrigin);
  });
});