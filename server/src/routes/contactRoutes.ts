
import { Router } from "express";

import type { RequestHandler } from "express";

export function createContactRouter(
  handleContact: RequestHandler
) {
  const router = Router();

  router.post("/", handleContact);

  return router;
}
