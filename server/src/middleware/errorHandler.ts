
import type {
  ErrorRequestHandler,
} from "express";

import { AppError } from "../errors/AppError.js";
import { logEvent } from "../utils/logger.js";

const ERROR_MESSAGES = {
  PROJECT_LIST_FAILED:
    "Unable to load projects.",

  PROJECT_LOOKUP_FAILED:
    "Unable to load the project.",

  CONTACT_PERSISTENCE_FAILED:
    "Unable to submit your enquiry. Please try again.",

  INTERNAL_ERROR:
    "An unexpected server error occurred.",
} as const;

function getParserErrorType(
  error: unknown
): string | undefined {
  if (
    typeof error === "object" &&
    error !== null &&
    "type" in error &&
    typeof error.type === "string"
  ) {
    return error.type;
  }

  return undefined;
}

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  req,
  res,
  next
) => {
  if (res.headersSent) {
    // Do not attempt a second response.
    return next(
      new Error("Response already started.")
    );
  }

  const endpoint = String(res.locals.endpoint);
  const requestId = String(res.locals.requestId);

  const parserError = getParserErrorType(error);

  let statusCode = 500;

  let code: string =
    error instanceof AppError
      ? error.code
      : "INTERNAL_ERROR";

  let message: string =
    error instanceof AppError
      ? ERROR_MESSAGES[error.code]
      : ERROR_MESSAGES.INTERNAL_ERROR;

  switch (parserError) {
    case "entity.parse.failed":
      statusCode = 400;
      code = "INVALID_JSON";
      message = "Invalid JSON request body.";
      break;

    case "entity.too.large":
      statusCode = 413;
      code = "PAYLOAD_TOO_LARGE";
      message = "Request body is too large.";
      break;

    case "encoding.unsupported":
    case "charset.unsupported":
      statusCode = 415;
      code = "UNSUPPORTED_FORMAT";
      message = "Unsupported request format.";
      break;
  }

  logEvent(
    statusCode >= 500 ? "error" : "warn",
    "request_failed",
    {
      requestId,
      endpoint,
      method: req.method,
      statusCode,
      errorCode: code,
    }
  );

  if (endpoint === "contact") {
    res.status(statusCode).json({
      success: false,
      code: statusCode < 500
        ? "VALIDATION_ERROR"
        : "SERVER_ERROR",

      message,

      ...(statusCode < 500
        ? { errors: {} }
        : {}),
    });

    return;
  }

  res.status(statusCode).json({
    message,
  });
};
