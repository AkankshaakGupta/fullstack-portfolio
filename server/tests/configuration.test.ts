import { describe, it, expect } from "vitest";

import { mkdtempSync, writeFileSync, rmSync } from "node:fs";

import { tmpdir } from "node:os";
import { join } from "node:path";

import { loadRuntimeEnvironment } from "../src/config/runtimeEnv.js";

import { loadAppConfig } from "../src/config/appConfig.js";

import { loadDatabaseConfig } from "../src/config/databaseConfig.js";

import { parseAllowedOrigins } from "../src/config/corsConfig.js";

describe("Application configuration", () => {
  it("uses safe development defaults", () => {
    const config = loadAppConfig({});

    expect(config.port).toBe(4000);
    expect(config.host).toBe("127.0.0.1");
    expect(config.mode).toBe("development");
    expect(config.jsonBodyLimit).toBe("16kb");
  });

  it("accepts a valid custom port", () => {
    expect(loadAppConfig({ PORT: "5000" }).port).toBe(5000);
  });

  it.each(["", "abc", "0", "-1", "1.5", "65536", "0x10"])(
    "rejects invalid port %s",
    (port) => {
      expect(() => loadAppConfig({ PORT: port })).toThrow("PORT");
    },
  );

  it("rejects an invalid runtime mode", () => {
    expect(() => loadAppConfig({ NODE_ENV: "invalid" })).toThrow(
      "Invalid NODE_ENV",
    );
  });

  it("binds to all interfaces in production", () => {
    const config = loadAppConfig({
      NODE_ENV: "production",
      PORT: "10000",
    });

    expect(config.host).toBe("0.0.0.0");
    expect(config.port).toBe(10000);
  });

  it("retains loopback binding in test mode", () => {
    const config = loadAppConfig({
      NODE_ENV: "test",
    });

    expect(config.host).toBe("127.0.0.1");
  });

  it("does not trust proxies by default", () => {
    expect(loadAppConfig({}).trustProxyHops).toBe(0);
  });

  it("accepts an explicitly configured proxy count", () => {
    expect(
      loadAppConfig({
        TRUST_PROXY_HOPS: "1",
      }).trustProxyHops,
    ).toBe(1);
  });

  it.each(["", "-1", "1.5", "6", "true", "abc", "0x10"])(
    "rejects invalid proxy configuration %s",
    (value) => {
      expect(() =>
        loadAppConfig({
          TRUST_PROXY_HOPS: value,
        }),
      ).toThrow("TRUST_PROXY_HOPS");
    },
  );
});

describe("Database configuration", () => {
  const environment = {
    MONGODB_URI: "mongodb://127.0.0.1:27018",
    MONGODB_DATABASE: "portfolio_test",
  };

  it("accepts valid database configuration", () => {
    const config = loadDatabaseConfig(environment);

    expect(config.uri).toBe(environment.MONGODB_URI);

    expect(config.databaseName).toBe("portfolio_test");
  });

  it("rejects a missing MongoDB URI", () => {
    expect(() =>
      loadDatabaseConfig({
        MONGODB_DATABASE: "portfolio_test",
      }),
    ).toThrow("MONGODB_URI is required");
  });

  it("rejects a missing database name", () => {
    expect(() =>
      loadDatabaseConfig({
        MONGODB_URI: environment.MONGODB_URI,
      }),
    ).toThrow("MONGODB_DATABASE is required");
  });

  it("rejects an unsupported URI scheme", () => {
    expect(() =>
      loadDatabaseConfig({
        ...environment,
        MONGODB_URI: "https://example.com",
      }),
    ).toThrow("Invalid MongoDB URI scheme");
  });

  it("rejects an invalid database name", () => {
    expect(() =>
      loadDatabaseConfig({
        ...environment,
        MONGODB_DATABASE: "invalid database",
      }),
    ).toThrow("Invalid MongoDB database name");
  });
});

describe("Runtime environment loading", () => {
  function withEnvFile(callback: (directory: string) => void) {
    const directory = mkdtempSync(join(tmpdir(), "portfolio-config-"));

    try {
      writeFileSync(join(directory, ".env"), "PORT=4000\nDEMO_VALUE=local\n");

      callback(directory);
    } finally {
      rmSync(directory, {
        recursive: true,
        force: true,
      });
    }
  }

  it("loads local development configuration", () => {
    withEnvFile((directory) => {
      const env = loadRuntimeEnvironment({}, directory);

      expect(env.PORT).toBe("4000");
      expect(env.DEMO_VALUE).toBe("local");
    });
  });

  it("prioritizes process environment values", () => {
    withEnvFile((directory) => {
      const env = loadRuntimeEnvironment({ PORT: "5000" }, directory);

      expect(env.PORT).toBe("5000");
    });
  });

  it.each(["test", "production"])(
    "does not load local files in %s mode",
    (mode) => {
      withEnvFile((directory) => {
        const env = loadRuntimeEnvironment({ NODE_ENV: mode }, directory);

        expect(env.DEMO_VALUE).toBeUndefined();
        expect(env.PORT).toBeUndefined();
      });
    },
  );
});

describe("CORS configuration", () => {
  it("uses local development defaults", () => {
    expect(parseAllowedOrigins(undefined, "development")).toEqual([
      "http://localhost:5173",
      "http://127.0.0.1:5173",
    ]);
  });

  it.each(["test", "production"] as const)(
    "defaults to an empty allowlist in %s",
    (mode) => {
      expect(parseAllowedOrigins(undefined, mode)).toEqual([]);
    },
  );

  it("removes duplicate origins", () => {
    expect(
      parseAllowedOrigins(
        "http://localhost:5173, http://localhost:5173",
        "development",
      ),
    ).toEqual(["http://localhost:5173"]);
  });

  it("accepts an explicitly empty allowlist", () => {
    expect(parseAllowedOrigins("", "development")).toEqual([]);
  });

  it.each(["*", "null", "localhost:5173", "https://example.com/projects"])(
    "rejects invalid origin %s",
    (origin) => {
      expect(() => parseAllowedOrigins(origin, "development")).toThrow();
    },
  );

  it("rejects HTTP origins in production", () => {
    expect(() =>
      parseAllowedOrigins("http://example.com", "production"),
    ).toThrow("HTTPS");
  });
});
