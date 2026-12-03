
import type { ErrorRequestHandler } from "express";

import {
  ContactPersistenceError,
} from "../errors/contactPersistenceError.js";

export const contactErrorHandler: ErrorRequestHandler = (
  error: unknown,
  _req,
  res,
  next
) => {
  // Delegate if the response has already started

  if (res.headersSent) {
    next(error);
    return;
  }

  // Handle application-specific storage failures

  if (error instanceof ContactPersistenceError) {
    console.error("Contact persistence failed.");

    res.status(500).json({
      success: false,
      code: "SERVER_ERROR",
      message:
        "Unable to submit your enquiry. Please try again.",
    });

    return;
  }

  // Inspect request parser errors

  const errorDetails =
    typeof error === "object" &&
    error !== null
      ? (error as Record<string, unknown>)
      : {};

  const status = errorDetails.status;

  // Oversized request body

  if (status === 413) {
    res.status(413).json({
      success: false,
      code: "VALIDATION_ERROR",
      message: "Request body is too large.",
      errors: {},
    });

    return;
  }

  // Unsupported request encoding or format

  if (status === 415) {
    res.status(415).json({
      success: false,
      code: "VALIDATION_ERROR",
      message: "Unsupported request format.",
      errors: {},
    });

    return;
  }

  // Malformed JSON or invalid request body

  if (status === 400) {
    res.status(400).json({
      success: false,
      code: "VALIDATION_ERROR",

      message:
        errorDetails.type === "entity.parse.failed"
          ? "Invalid JSON request body."
          : "Invalid request body.",

      errors: {},
    });

    return;
  }

  // Fallback for unexpected errors

  console.error(
    "Contact request processing failed."
  );

  res.status(500).json({
    success: false,
    code: "SERVER_ERROR",
    message:
      "Unable to submit your enquiry. Please try again.",
  });
};
