import type { RequestHandler } from "express";

import type { ContactService } from "../services/contactService.js";
import { AppError } from "../errors/AppError.js";
import { ContactIdempotencyConflictError } from "../errors/contactIdempotencyConflict.js";
import { isValidContactIdempotencyKey } from "../utils/contactIdempotency.js";

export function createContactController(
  contactService: ContactService,
): RequestHandler {
  return async (req, res, next) => {
    try {
      const idempotencyKey = req.get("Idempotency-Key");

      if (
        idempotencyKey !== undefined &&
        !isValidContactIdempotencyKey(idempotencyKey)
      ) {
        res.status(400).json({
          success: false,
          code: "INVALID_IDEMPOTENCY_KEY",
          message:
            "Idempotency-Key must contain 1 to 128 URL-safe characters.",
        });
        return;
      }

      const result =
        idempotencyKey === undefined
          ? await contactService.create(req.body)
          : await contactService.create(req.body, idempotencyKey);

      if (result.status === "invalid") {
        res.status(400).json({
          success: false,
          code: "VALIDATION_ERROR",
          message: result.message,
          errors: result.errors,
        });

        return;
      }

      res.status(result.replayed ? 200 : 201).json({
        success: true,
        message: "Your enquiry has been received.",
        submissionId: result.submissionId,
      });
    } catch (error) {
      if (error instanceof ContactIdempotencyConflictError) {
        res.status(409).json({
          success: false,
          code: "IDEMPOTENCY_CONFLICT",
          message:
            "This idempotency key was already used for different contact values.",
        });
        return;
      }

      next(new AppError("CONTACT_PERSISTENCE_FAILED"));
    }
  };
}
