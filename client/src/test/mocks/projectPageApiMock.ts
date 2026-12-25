import type { Project } from "@portfolio/contracts";

import { readProjectPageQuery } from "../../utils/projectPageQuery";

import { createProjectPage } from "../fixtures/projectPage";

import { jsonResponse } from "./fetchMock";

// Mirrors the server's search and technology filtering.
function filterProjects(
  projects: readonly Project[],
  searchQuery: string,
  activeFilter: string,
): Project[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return projects.filter(
    ({ title, description, technologies }) =>
      (activeFilter === "All" || technologies.includes(activeFilter)) &&
      [title, description, ...technologies].some((text) =>
        text.toLowerCase().includes(normalizedQuery),
      ),
  );
}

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

  const url = new URL(rawUrl, "http://localhost");

  if (url.pathname !== "/api/projects/page") {
    throw new Error(`Unexpected API request: ${url.pathname}`);
  }

  const query = readProjectPageQuery(url.searchParams);

  const filtered = filterProjects(
    projects,
    query.search,
    query.technology,
  ).sort((a, b) => a.id - b.id);

  const offset = (query.page - 1) * query.pageSize;

  const items = filtered.slice(offset, offset + query.pageSize);

  return jsonResponse(
    createProjectPage(items, {
      page: query.page,
      pageSize: query.pageSize,
      total: filtered.length,
    }),
  );
}
