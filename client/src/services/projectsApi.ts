
import type {
  Project,
  ProjectPageQuery,
  ProjectPageResponse,
} from "@portfolio/contracts";

import {
  isProject,
  isProjectList,
  isProjectPageResponse,
} from "../utils/apiGuards";


export async function getProjects(
  signal?: AbortSignal
): Promise<Project[]> {
  const response = await fetch('/api/projects', {
    signal,
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch projects: ${response.status}`
    );
  }

  const data: unknown = await response.json();

  if (!isProjectList(data)) {
    throw new Error('Invalid projects response');
  }

  return data;
}


export class ProjectApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);

    this.name = 'ProjectApiError';
    this.status = status;
  }
}

export async function getProjectById(
  id: string,
  signal?: AbortSignal
): Promise<Project> {
  const response = await fetch(
    `/api/projects/${encodeURIComponent(id)}`,
    { signal }
  );

  if (!response.ok) {
    throw new ProjectApiError(
      `Failed to fetch project: ${response.status}`,
      response.status
    );
  }

  const data: unknown = await response.json();

  if (!isProject(data)) {
    throw new Error('Invalid project response');
  }

  return data;
}


export async function getProjectsPage(
  query: ProjectPageQuery,
  signal?: AbortSignal,
): Promise<ProjectPageResponse> {
  const params = new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
    search: query.search,
    technology: query.technology,
  });

  const response = await fetch(
    `/api/projects/page?${params.toString()}`,
    { signal },
  );

  if (!response.ok) {
    throw new ProjectApiError(
      `Failed to fetch projects: ${response.status}`,
      response.status,
    );
  }

  const data: unknown =
    await response.json();

  if (!isProjectPageResponse(data)) {
    throw new Error(
      "Invalid paginated projects response",
    );
  }

  if (
    data.pagination.page !== query.page ||
    data.pagination.pageSize !== query.pageSize
  ) {
    throw new Error(
      "Unexpected pagination metadata",
    );
  }

  return data;
}
