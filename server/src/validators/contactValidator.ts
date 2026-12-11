
import type {
  ContactFieldErrors,
  ContactValidationResult,
} from "../models/contact.js";
import {
  CONTACT_FIELD_LIMITS,
  CONTACT_MESSAGE_MIN_LENGTH,
} from "@portfolio/contracts";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContactSubmission(
  body: unknown
): ContactValidationResult {
  
  const ALLOWED_CONTACT_FIELDS =
  new Set<string>([
    "name",
    "email",
    "message",
  ]);

  if (
    typeof body !== "object" ||
    body === null ||
    Array.isArray(body) || 
    Object.keys(body).some(
      (key) => !ALLOWED_CONTACT_FIELDS.has(key)
    )
  ) {
    return {
      valid: false,
      message: "A JSON object is required.",
      errors: {},
    };
  }

  const input = body as Record<string, unknown>;

  

  const errors: ContactFieldErrors = {};

  // Validate types and normalize values

  const name =
    typeof input.name === "string"
      ? input.name.trim()
      : null;

  const email =
    typeof input.email === "string"
      ? input.email.trim()
      : null;

  const message =
    typeof input.message === "string"
      ? input.message.trim()
      : null;

  // Name validation

  if (name === null) {
    errors.name = "Name must be a string.";
  } else if (name.length === 0) {
    errors.name = "Name is required.";
  } else if (name.length > CONTACT_FIELD_LIMITS.name) {
    errors.name =
      "Name must not exceed 100 characters.";
  }

  // Email validation

  if (email === null) {
    errors.email = "Email must be a string.";
  } else if (email.length === 0) {
    errors.email = "Email is required.";
  } else if (email.length > CONTACT_FIELD_LIMITS.email) {
    errors.email =
      "Email must not exceed 254 characters.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  // Message validation

  if (message === null) {
    errors.message = "Message must be a string.";
  } else if (message.length === 0) {
    errors.message = "Message is required.";
  } else if (message.length < CONTACT_MESSAGE_MIN_LENGTH) {
    errors.message =
      "Message must contain at least 10 characters.";
  } else if (message.length > CONTACT_FIELD_LIMITS.message) {
    errors.message =
      "Message must not exceed 1,000 characters.";
  }

  // Return validation failures

  if (
    name === null ||
    email === null ||
    message === null ||
    Object.keys(errors).length > 0
  ) {
    return {
      valid: false,
      message: "Please correct the highlighted fields.",
      errors,
    };
  }

  // Return validated and normalized values

  return {
    valid: true,
    values: {
      name,
      email,
      message,
    },
  };
}
