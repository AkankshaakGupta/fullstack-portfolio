
import { performance } from "node:perf_hooks";

import type {
  RequestHandler,
} from "express";

import { logEvent } from "../utils/logger.js";

export const requestLogger: RequestHandler = (
  req,
  res,
  next
) => {
  const start = performance.now();

  const context = {
    requestId: String(res.locals.requestId),
    endpoint: String(res.locals.endpoint),
    method: req.method,
  };

  res.once("finish", () => {
    logEvent("info", "request_completed", {
      ...context,

      statusCode: res.statusCode,

      durationMs: Math.round(
        performance.now() - start
      ),
    });
  });

  res.once("close", () => {
    if (!res.writableFinished) {
      logEvent("warn", "request_aborted", {
        ...context,

        durationMs: Math.round(
          performance.now() - start
        ),
      });
    }
  });

  next();
};
