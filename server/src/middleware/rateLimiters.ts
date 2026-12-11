
import { rateLimit } from "express-rate-limit";

import type {
  RateLimitRule,
} from "../config/rateLimitConfig.js";

export function createProjectRateLimiter(
  config: RateLimitRule
) {
  return rateLimit({
    windowMs: config.windowMs,
    limit: config.limit,

    standardHeaders: "draft-8",
    legacyHeaders: false,

    statusCode: 429,

    skip: (req) =>
      req.method !== "GET" &&
      req.method !== "HEAD",

    skipSuccessfulRequests: false,
    skipFailedRequests: false,

    handler: (_req, res) => {
      res.setHeader("Cache-Control", "no-store");

      res.status(429).json({
        message:
          "Too many project requests. Please try again later.",
      });
    },
  });
}

export function createContactRateLimiter(
  config: RateLimitRule
) {
  return rateLimit({
    windowMs: config.windowMs,
    limit: config.limit,

    standardHeaders: "draft-8",
    legacyHeaders: false,

    statusCode: 429,

    skip: (req) => req.method !== "POST",

    skipSuccessfulRequests: false,
    skipFailedRequests: false,

    handler: (_req, res) => {
      res.setHeader("Cache-Control", "no-store");

      res.status(429).json({
        success: false,
        code: "RATE_LIMITED",
        message:
          "Too many contact requests. Please try again later.",
      });
    },
  });
}