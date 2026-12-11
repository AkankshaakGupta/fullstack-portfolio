
import { randomUUID } from "node:crypto";

import type {
  RequestHandler,
} from "express";

export const requestContext: RequestHandler = (
  req,
  res,
  next
) => {
  const requestId = randomUUID();

  let endpoint = "other";

  if (req.path === "/api/health") {
    endpoint = "health";
  } else if (
    req.path === "/api/projects" ||
    req.path.startsWith("/api/projects/")
  ) {
    endpoint = "projects";
  } else if (
    req.path === "/api/contact" ||
    req.path.startsWith("/api/contact/")
  ) {
    endpoint = "contact";
  }

  res.locals.requestId = requestId;
  res.locals.endpoint = endpoint;

  res.setHeader("X-Request-Id", requestId);

  next();
};
