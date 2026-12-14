
import {
  PROJECT_QUERY_LIMITS,
  type ProjectPageQuery,
  type ProjectTechnologyFilter,
} from "@portfolio/contracts";

function parsePositiveInteger(
  value: string | null,
  fallback: number,
  maximum: number,
): number {
  if (
    value === null ||
    !/^[1-9]\d*$/.test(value)
  ) {
    return fallback;
  }

  const parsed = Number(value);

  return (
    Number.isSafeInteger(parsed) &&
    parsed <= maximum
  )
    ? parsed
    : fallback;
}

function parseTechnology(
  value: string | null,
): ProjectTechnologyFilter {
  switch (
    value?.trim().toLowerCase()
  ) {
    case "angular":
      return "Angular";

    case "react":
      return "React";

    default:
      return "All";
  }
}

export function readProjectPageQuery(
  params: URLSearchParams,
): ProjectPageQuery {
  return {
    page: parsePositiveInteger(
      params.get("page"),
      PROJECT_QUERY_LIMITS.defaultPage,
      PROJECT_QUERY_LIMITS.maxPage,
    ),

    pageSize: parsePositiveInteger(
      params.get("pageSize"),
      PROJECT_QUERY_LIMITS.defaultPageSize,
      PROJECT_QUERY_LIMITS.maxPageSize,
    ),

    search: (
      params.get("search") ?? ""
    )
      .trim()
      .slice(
        0,
        PROJECT_QUERY_LIMITS.maxSearchLength,
      ),

    technology: parseTechnology(
      params.get("technology"),
    ),
  };
}
