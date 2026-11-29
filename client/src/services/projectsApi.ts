
import type { WorkItem } from '../types/project';

function isWorkItem(value: unknown): value is WorkItem {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return false;
  }

  const project = value as Record<string, unknown>;

  return (
    typeof project.id === 'number' &&
    typeof project.title === 'string' &&
    typeof project.description === 'string' &&
    Array.isArray(project.technologies) &&
    project.technologies.every(
      (technology) => typeof technology === 'string'
    ) &&
    Array.isArray(project.highlights) &&
    project.highlights.every(
      (highlight) => typeof highlight === 'string'
    )
  );
}

export async function getProjects(
  signal?: AbortSignal
): Promise<WorkItem[]> {
  const response = await fetch('/api/projects', {
    signal,
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch projects: ${response.status}`
    );
  }

  const data: unknown = await response.json();

  if (
    !Array.isArray(data) ||
    !data.every(isWorkItem)
  ) {
    throw new Error('Invalid projects API response');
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
): Promise<WorkItem> {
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

  if (!isWorkItem(data)) {
    throw new Error('Invalid project API response');
  }

  return data;
}

