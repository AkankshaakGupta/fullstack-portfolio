
import {
  PROJECT_QUERY_LIMITS,
  type ProjectPageQuery,
  type ProjectTechnologyFilter,
  type ProjectQueryErrors,
} from "@portfolio/contracts";



export type ProjectQueryValidationResult =
  | {
      valid: true;
      values: ProjectPageQuery;
    }
  | {
      valid: false;
      message: string;
      errors: ProjectQueryErrors;
    };

const ALLOWED_QUERY_FIELDS = new Set([
  "page",
  "pageSize",
  "search",
  "technology",
]);

function parsePositiveInteger(
  value: unknown,
  defaultValue: number,
  maxValue: number,
): number | null {
  if (value === undefined) {
    return defaultValue;
  }

  if (
    typeof value !== "string" ||
    !/^[1-9]\d*$/.test(value)
  ) {
    return null;
  }

  const parsed = Number(value);

  if (
    !Number.isSafeInteger(parsed) ||
    parsed > maxValue
  ) {
    return null;
  }

  return parsed;
}

export function validateProjectQuery(
  query: unknown,
): ProjectQueryValidationResult {
  if (
    typeof query !== "object" ||
    query === null ||
    Array.isArray(query)
  ) {
    return {
      valid: false,
      message: "Invalid project query.",
      errors: {
        query: "Query must be an object.",
      },
    };
  }

  const input = query as Record<string, unknown>;
  const errors: ProjectQueryErrors = {};

  const unknownFields = Object.keys(input).filter(
    (key) => !ALLOWED_QUERY_FIELDS.has(key),
  );

  if (unknownFields.length > 0) {
    errors.query = "Unsupported query parameters.";
  }

  // Page validation

  const page = parsePositiveInteger(
    input.page,
    PROJECT_QUERY_LIMITS.defaultPage,
    PROJECT_QUERY_LIMITS.maxPage,
  );

  if (page === null) {
    errors.page =
      `Page must be an integer between 1 and ${PROJECT_QUERY_LIMITS.maxPage}.`;
  }

  // Page size validation

  const pageSize = parsePositiveInteger(
    input.pageSize,
    PROJECT_QUERY_LIMITS.defaultPageSize,
    PROJECT_QUERY_LIMITS.maxPageSize,
  );

  if (pageSize === null) {
    errors.pageSize =
      `Page size must be an integer between 1 and ${PROJECT_QUERY_LIMITS.maxPageSize}.`;
  }

  // Search validation

  const search =
    input.search === undefined
      ? ""
      : typeof input.search === "string"
        ? input.search.trim()
        : null;

  if (search === null) {
    errors.search = "Search must be a string.";
  } else if (
    search.length > PROJECT_QUERY_LIMITS.maxSearchLength
  ) {
    errors.search =
      `Search must not exceed ${PROJECT_QUERY_LIMITS.maxSearchLength} characters.`;
  }

  // Technology validation

  let technology: ProjectTechnologyFilter | null = null;

  if (input.technology === undefined) {
    technology = "All";
  } else if (typeof input.technology === "string") {
    switch (input.technology.trim().toLowerCase()) {
      case "all":
        technology = "All";
        break;

      case "angular":
        technology = "Angular";
        break;

      case "react":
        technology = "React";
        break;
    }
  }

  if (technology === null) {
    errors.technology =
      "Technology must be All, Angular, or React.";
  }

  // Validation failure

  if (
    page === null ||
    pageSize === null ||
    search === null ||
    technology === null ||
    Object.keys(errors).length > 0
  ) {
    return {
      valid: false,
      message: "Invalid project query.",
      errors,
    };
  }

  // Normalized query

  return {
    valid: true,
    values: {
      page,
      pageSize,
      search,
      technology,
    },
  };
}
