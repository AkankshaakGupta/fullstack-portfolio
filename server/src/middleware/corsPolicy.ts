import cors from "cors";

import type { RequestHandler } from "express";

export function createCorsPolicy(
  allowedOrigins: readonly string[],
): RequestHandler {
  const allowed = new Set(allowedOrigins);

  const middleware = cors({
    origin(origin, callback) {
      const permitted = origin !== undefined && allowed.has(origin);

      callback(null, permitted);
    },

    methods: ["GET", "HEAD", "POST"],

    allowedHeaders: ["Content-Type", "Idempotency-Key"],
    exposedHeaders: [
      "Retry-After",
      "RateLimit",
      "RateLimit-Policy",
      "X-Request-Id",
    ],

    credentials: false,

    maxAge: 600,

    optionsSuccessStatus: 204,
  });

  return (req, res, next) => {
    res.vary("Origin");

    middleware(req, res, next);
  };
}
