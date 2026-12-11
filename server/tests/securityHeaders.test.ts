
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

function createSecurityTestApp(
  mode: "development" | "test" | "production"
) {
  return createApp({
    config: loadAppConfig({
      NODE_ENV: mode,
    }),
  });
}

describe("HTTP security headers", () => {
  it("sets the content type protection header", async () => {
    const response = await request(
      createSecurityTestApp("test")
    ).get("/api/health");

    expect(response.status).toBe(200);

    expect(
      response.headers["x-content-type-options"]
    ).toBe("nosniff");
  });

  it("prevents framing", async () => {
    const response = await request(
      createSecurityTestApp("test")
    ).get("/api/health");

    expect(
      response.headers["x-frame-options"]
    ).toBe("DENY");
  });

  it("removes framework identification", async () => {
    const response = await request(
      createSecurityTestApp("test")
    ).get("/api/health");

    expect(
      response.headers["x-powered-by"]
    ).toBeUndefined();
  });

  it("sets a restrictive referrer policy", async () => {
    const response = await request(
      createSecurityTestApp("test")
    ).get("/api/health");

    expect(
      response.headers["referrer-policy"]
    ).toBe("no-referrer");
  });

  it("sets the expected CSP directives", async () => {
    const response = await request(
      createSecurityTestApp("test")
    ).get("/api/health");

    const policy =
      response.headers["content-security-policy"];

    expect(policy).toContain(
      "frame-ancestors 'none'"
    );

    expect(policy).toContain(
      "object-src 'none'"
    );
  });

  it.each(["development", "test"] as const)(
    "disables HTTPS enforcement headers in %s mode",
    async (mode) => {
      const response = await request(
        createSecurityTestApp(mode)
      ).get("/api/health");

      expect(
        response.headers["strict-transport-security"]
      ).toBeUndefined();

      expect(
        response.headers["content-security-policy"]
      ).not.toContain("upgrade-insecure-requests");
    }
  );

  it("sets HSTS in production mode", async () => {
    const response = await request(
      createSecurityTestApp("production")
    ).get("/api/health");

    expect(
      response.headers["strict-transport-security"]
    ).toContain("max-age=31536000");
  });

  it("enables HTTPS upgrades in production CSP", async () => {
    const response = await request(
      createSecurityTestApp("production")
    ).get("/api/health");

    expect(
      response.headers["content-security-policy"]
    ).toContain("upgrade-insecure-requests");
  });

  it("includes security headers on error responses", async () => {
    const response = await request(
      createSecurityTestApp("test")
    ).get("/api/projects/123");

    expect(response.status).toBe(404);

    expect(
      response.headers["x-content-type-options"]
    ).toBe("nosniff");

    expect(
      response.headers["x-frame-options"]
    ).toBe("DENY");
  });
});
