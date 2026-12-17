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
  trustProxyHops: number;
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

  const rawTrustProxyHops = env.TRUST_PROXY_HOPS ?? "0";

  if (!/^[0-5]$/.test(rawTrustProxyHops)) {
    throw new Error("TRUST_PROXY_HOPS must be an integer between 0 and 5.");
  }

  const trustProxyHops = Number(rawTrustProxyHops);

  return {
    mode,
    port,
    host: mode === "production" ? "0.0.0.0" : "127.0.0.1",
    trustProxyHops,
    jsonBodyLimit: "16kb",
    contactStorageDir: resolve(process.cwd(), "data", "contact-submissions"),
    corsAllowedOrigins: parseAllowedOrigins(env.CORS_ALLOWED_ORIGINS, mode),
    rateLimits: DEFAULT_RATE_LIMITS,
  };
}
