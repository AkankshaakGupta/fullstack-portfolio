
import {
  PROJECT_QUERY_LIMITS,
  type ProjectPagination,
} from "@portfolio/contracts";

import {
  Button,
} from "../Button/Button";

import styles from "./Pagination.module.css";

type PaginationProps = {
  pagination: ProjectPagination;

  onPageChange: (page: number) => void;
};

export function Pagination({
  pagination,
  onPageChange,
}: PaginationProps) {
  const {
    page,
    totalPages,
    hasNextPage,
    hasPreviousPage,
  } = pagination;

  if (totalPages === 0) {
    return null;
  }

  if (page > totalPages) {
    return (
      <nav
        className={styles.pagination}
        aria-label="Project pagination"
      >
        <Button
          variant="secondary"
          onClick={() =>
            onPageChange(1)
          }
        >
          Go to First Page
        </Button>
      </nav>
    );
  }

  return (
    <nav
      className={styles.pagination}
      aria-label="Project pagination"
    >
      <Button
        variant="secondary"
        disabled={!hasPreviousPage}
        onClick={() =>
          onPageChange(page - 1)
        }
      >
        Previous
      </Button>

      <span
        className={styles.pageInfo}
        role="status"
      >
        Page {page} of {totalPages}
      </span>

      <Button
  variant="secondary"
  disabled={
    !hasNextPage ||
    page >= PROJECT_QUERY_LIMITS.maxPage
  }
  onClick={() => onPageChange(page + 1)}
>
  Next
</Button>
    </nav>
  );
}
