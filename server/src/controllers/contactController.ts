
import type { RequestHandler } from "express";

import type {
  ContactService,
} from "../services/contactService.js";

export function createContactController(
  contactService: ContactService
): RequestHandler {
  return async (req, res, next) => {
    try {
      const result =
        await contactService.create(req.body);

      if (result.status === "invalid") {
        res.status(400).json({
          success: false,
          code: "VALIDATION_ERROR",
          message: result.message,
          errors: result.errors,
        });

        return;
      }

      res.status(201).json({
        success: true,
        message: "Your enquiry has been received.",
        submissionId: result.submissionId,
      });
    } catch (error) {
      next(
        error instanceof Error
          ? error
          : new Error("Unexpected contact error.")
      );
    }
  };
}
