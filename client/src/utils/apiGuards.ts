import type {
  Project,
  ProjectPageResponse,
  ContactFieldErrors,
  ContactSubmissionResponse,
} from "@portfolio/contracts";

import {
  CONTACT_FIELD_LIMITS,
  PROJECT_QUERY_LIMITS,
} from "@portfolio/contracts";
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((item: unknown) => typeof item === "string")
  );
}

// Diagrams must be same-origin paths, never external or protocol-relative URLs.
function isProjectDiagram(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.src === "string" &&
    value.src.startsWith("/") &&
    !value.src.startsWith("//") &&
    typeof value.alt === "string" &&
    value.alt.length > 0 &&
    (value.caption === undefined || typeof value.caption === "string")
  );
}

function isProjectFacts(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.company === "string" &&
    typeof value.role === "string" &&
    typeof value.status === "string"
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
    isStringArray(value.highlights) &&
    (value.context === undefined || typeof value.context === "string") &&
    (value.problem === undefined || typeof value.problem === "string") &&
    (value.role === undefined || typeof value.role === "string") &&
    (value.aiUsage === undefined || typeof value.aiUsage === "string") &&
    (value.metrics === undefined ||
      (Array.isArray(value.metrics) &&
        value.metrics.every(
          (metric: unknown) =>
            isRecord(metric) &&
            typeof metric.value === "string" &&
            typeof metric.label === "string",
        ))) &&
    (value.decisions === undefined || isStringArray(value.decisions)) &&
    (value.nextSteps === undefined || isStringArray(value.nextSteps)) &&
    (value.diagram === undefined || isProjectDiagram(value.diagram)) &&
    (value.impact === undefined || isStringArray(value.impact)) &&
    (value.testing === undefined || isStringArray(value.testing)) &&
    (value.facts === undefined || isProjectFacts(value.facts)) &&
    (value.repositoryUrl === undefined || isSafeHttpUrl(value.repositoryUrl)) &&
    (value.liveUrl === undefined || isSafeHttpUrl(value.liveUrl))
  );
}

function isSafeHttpUrl(value: unknown): value is string {
  if (typeof value !== "string") {
    return false;
  }

  try {
    return ["https:", "http:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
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
    case "IDEMPOTENCY_CONFLICT":
    case "INVALID_IDEMPOTENCY_KEY":
      return true;

    default:
      return false;
  }
}

function isSafeIntegerInRange(
  value: unknown,
  minimum: number,
  maximum: number,
): value is number {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value >= minimum &&
    value <= maximum
  );
}

export function isProjectPageResponse(
  value: unknown,
): value is ProjectPageResponse {
  if (
    !isRecord(value) ||
    !isProjectList(value.items) ||
    !isRecord(value.pagination)
  ) {
    return false;
  }

  const { page, pageSize, total, totalPages, hasNextPage, hasPreviousPage } =
    value.pagination;

  if (
    !isSafeIntegerInRange(page, 1, PROJECT_QUERY_LIMITS.maxPage) ||
    !isSafeIntegerInRange(pageSize, 1, PROJECT_QUERY_LIMITS.maxPageSize) ||
    !isSafeIntegerInRange(total, 0, Number.MAX_SAFE_INTEGER) ||
    !isSafeIntegerInRange(totalPages, 0, Number.MAX_SAFE_INTEGER)
  ) {
    return false;
  }

  return (
    typeof hasNextPage === "boolean" &&
    typeof hasPreviousPage === "boolean" &&
    totalPages === Math.ceil(total / pageSize) &&
    hasNextPage === page < totalPages &&
    hasPreviousPage === (totalPages > 0 && page > 1) &&
    value.items.length <= pageSize
  );
}
