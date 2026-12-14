
import {
  PROJECT_QUERY_LIMITS,
  type Project,
  type ProjectPageResponse,
} from "@portfolio/contracts";

export function createProjectPage(
  items: Project[],
  options: {
    page?: number;
    pageSize?: number;
    total?: number;
  } = {},
): ProjectPageResponse {
  const page =
    options.page ??
    PROJECT_QUERY_LIMITS.defaultPage;

  const pageSize =
    options.pageSize ??
    PROJECT_QUERY_LIMITS.defaultPageSize;

  const total =
    options.total ?? items.length;

  const totalPages =
    Math.ceil(total / pageSize);

  return {
    items,

    pagination: {
      page,
      pageSize,
      total,
      totalPages,

      hasNextPage:
        page < totalPages,

      hasPreviousPage:
        totalPages > 0 && page > 1,
    },
  };
}
