import { resolve } from "node:path";
import { parseAllowedOrigins } from "./corsConfig.js";
import { RateLimitConfig, DEFAULT_RATE_LIMITS } from "./rateLimitConfig.js";

export type AppConfig = Readonly<{
  mode: "development" | "test" | "production";
  port: number;
  host: string;
  jsonBodyLimit: string;
  contactStorageDir: string;
  corsAllowedOrigins: readonly string[];
  rateLimits: RateLimitConfig;
}>;

export function loadAppConfig(env: NodeJS.ProcessEnv): AppConfig {
  const mode = env.NODE_ENV ?? "development";

  if (mode !== "development" && mode !== "test" && mode !== "production") {
    throw new Error("Invalid NODE_ENV.");
  }

  const rawPort = env.PORT ?? "4000";

  if (!/^\d+$/.test(rawPort)) {
    throw new Error("PORT must be an integer.");
  }

  const port = Number(rawPort);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be between 1 and 65535.");
  }

  return {
    mode,
    port,
    host: "127.0.0.1",
    jsonBodyLimit: "16kb",
    contactStorageDir: resolve(process.cwd(), "data", "contact-submissions"),
    corsAllowedOrigins: parseAllowedOrigins(env.CORS_ALLOWED_ORIGINS, mode),
    rateLimits: DEFAULT_RATE_LIMITS,
  };
}
