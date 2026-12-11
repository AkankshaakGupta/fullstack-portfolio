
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

import {
  createReadinessCheck,
} from "../src/database/databaseReadiness.js";

function createFixture(
  check: () => Promise<boolean>,
  shuttingDown = false
) {
  return createApp({
    config: loadAppConfig({
      NODE_ENV: "test",
    }),

    readinessCheck: check,

    isShuttingDown: () => shuttingDown,
  });
}

describe("Application health", () => {
  it("reports liveness without database access",
    async () => {
      const check = vi.fn()
        .mockResolvedValue(false);

      const response = await request(
        createFixture(check)
      ).get("/api/health");

      expect(response.status).toBe(200);

      expect(check).not.toHaveBeenCalled();
    }
  );

  it("reports readiness when MongoDB is available",
    async () => {
      const response = await request(
        createFixture(async () => true)
      ).get("/api/health/ready");

      expect(response.status).toBe(200);

      expect(response.body).toEqual({
        status: "ready",
      });
    }
  );

  it("returns 503 when the dependency is unavailable",
    async () => {
      const response = await request(
        createFixture(async () => false)
      ).get("/api/health/ready");

      expect(response.status).toBe(503);

      expect(response.body).toEqual({
        status: "not_ready",
      });
    }
  );

  it("does not expose database error details",
    async () => {
      const response = await request(
        createFixture(async () => {
          throw new Error(
            "FICTIONAL_PRIVATE_DATABASE_ERROR"
          );
        })
      ).get("/api/health/ready");

      expect(response.status).toBe(503);

      expect(response.text).not.toContain(
        "FICTIONAL_PRIVATE_DATABASE_ERROR"
      );
    }
  );

  it("reports unavailable during shutdown",
    async () => {
      const check = vi.fn()
        .mockResolvedValue(true);

      const response = await request(
        createFixture(check, true)
      ).get("/api/health/ready");

      expect(response.status).toBe(503);

      expect(check).not.toHaveBeenCalled();
    }
  );

  it("prevents caching readiness responses",
    async () => {
      const response = await request(
        createFixture(async () => true)
      ).get("/api/health/ready");

      expect(
        response.headers["cache-control"]
      ).toBe("no-store");

      expect(
        response.headers["x-request-id"]
      ).toBeDefined();
    }
  );

  it("rejects new project operations during shutdown",
    async () => {
      const response = await request(
        createFixture(async () => true, true)
      ).get("/api/projects");

      expect(response.status).toBe(503);
    }
  );
});

describe("Database readiness checker", () => {
  it("returns true after a successful check",
    async () => {
      const check = createReadinessCheck(
        async () => ({ ok: 1 }),
        1000
      );

      await expect(check()).resolves.toBe(true);
    }
  );

  it("returns false after a rejected check",
    async () => {
      const check = createReadinessCheck(
        async () => {
          throw new Error("Database unavailable");
        },
        1000
      );

      await expect(check()).resolves.toBe(false);
    }
  );

  it("shares overlapping database checks",
    async () => {
      const ping = vi.fn()
        .mockResolvedValue({ ok: 1 });

      const check = createReadinessCheck(
        ping,
        1000
      );

      const results = await Promise.all([
        check(),
        check(),
        check(),
      ]);

      expect(results).toEqual([
        true,
        true,
        true,
      ]);

      expect(ping).toHaveBeenCalledTimes(1);
    }
  );

  it("returns false when the readiness deadline expires",
    async () => {
      const check = createReadinessCheck(
        () => new Promise<void>(() => {}),
        20
      );

      await expect(check()).resolves.toBe(false);
    }
  );

  it("can recover after a database failure",
    async () => {
      const ping = vi.fn()
        .mockRejectedValueOnce(
          new Error("Database unavailable")
        )
        .mockResolvedValueOnce({ ok: 1 });

      const check = createReadinessCheck(
        ping,
        1000
      );

      await expect(check()).resolves.toBe(false);

      await expect(check()).resolves.toBe(true);

      expect(ping).toHaveBeenCalledTimes(2);
    }
  );
});


it("retains the in-flight check after a caller times out",
  async () => {
    vi.useFakeTimers();

    try {
      let resolvePing!: (value: unknown) => void;

      const ping = vi.fn(
        () => new Promise<unknown>((resolve) => {
          resolvePing = resolve;
        })
      );

      const check = createReadinessCheck(
        ping,
        2000
      );

      const first = check();

      await vi.advanceTimersByTimeAsync(2000);

      await expect(first).resolves.toBe(false);

      const second = check();

      expect(ping).toHaveBeenCalledTimes(1);

      resolvePing({ ok: 1 });

      await expect(second).resolves.toBe(true);

      expect(ping).toHaveBeenCalledTimes(1);
    } finally {
      vi.clearAllTimers();
      vi.useRealTimers();
    }
  }
);