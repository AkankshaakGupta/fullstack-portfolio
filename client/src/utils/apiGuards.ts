import type {
  Project,
  ContactFieldErrors,
  ContactSubmissionResponse,
} from "@portfolio/contracts";

import { CONTACT_FIELD_LIMITS } from "@portfolio/contracts";

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((item: unknown) => typeof item === "string")
  );
}

export function isProject(value: unknown): value is Project {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "number" &&
    Number.isSafeInteger(value.id) &&
    value.id > 0 &&
    typeof value.title === "string" &&
    typeof value.description === "string" &&
    isStringArray(value.technologies) &&
    isStringArray(value.highlights)
  );
}

export function isProjectList(value: unknown): value is Project[] {
  return Array.isArray(value) && value.every(isProject);
}

export function isContactFieldErrors(
  value: unknown,
): value is ContactFieldErrors {
  if (!isRecord(value)) {
    return false;
  }

  return Object.entries(value).every(
    ([field, message]) =>
      Object.prototype.hasOwnProperty.call(CONTACT_FIELD_LIMITS, field) &&
      typeof message === "string",
  );
}

export function isContactSubmissionResponse(
  value: unknown,
): value is ContactSubmissionResponse {
  if (!isRecord(value) || typeof value.message !== "string") {
    return false;
  }

  if (value.success === true) {
    return (
      typeof value.submissionId === "string" && value.submissionId.length > 0
    );
  }

  if (value.success !== false) {
    return false;
  }

  switch (value.code) {
    case "VALIDATION_ERROR":
      return isContactFieldErrors(value.errors);

    case "SERVER_ERROR":
    case "RATE_LIMITED":
      return true;

    default:
      return false;
  }
}
