
import type {
  Project,
} from "@portfolio/contracts";

import {
  filterProjects,
} from "../../utils/projectFilters";

import {
  readProjectPageQuery,
} from "../../utils/projectPageQuery";

import {
  createProjectPage,
} from "../fixtures/projectPage";

import {
  jsonResponse,
} from "./fetchMock";

export function respondWithProjectPage(
  input: RequestInfo | URL,
  projects: Project[],
): Response {
  const rawUrl =
    typeof input === "string"
      ? input
      : input instanceof URL
        ? input.href
        : input.url;

  const url = new URL(
    rawUrl,
    "http://localhost",
  );

  if (
    url.pathname !== "/api/projects/page"
  ) {
    throw new Error(
      `Unexpected API request: ${url.pathname}`,
    );
  }

  const query =
    readProjectPageQuery(
      url.searchParams,
    );

  const filtered = filterProjects(
    projects,
    query.search,
    query.technology,
  ).sort(
    (a, b) => a.id - b.id,
  );

  const offset =
    (query.page - 1) *
    query.pageSize;

  const items = filtered.slice(
    offset,
    offset + query.pageSize,
  );

  return jsonResponse(
    createProjectPage(items, {
      page: query.page,
      pageSize: query.pageSize,
      total: filtered.length,
    }),
  );
}
