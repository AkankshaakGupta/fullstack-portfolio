
import {
  useSearchParams,
} from "react-router";

import {
  PROJECT_QUERY_LIMITS,
  type ProjectTechnologyFilter,
} from "@portfolio/contracts";

import {
  ProjectCard,
} from "../ProjectCard/ProjectCard";

import {
  Button,
} from "../ui/Button/Button";

import {
  Input,
} from "../ui/Input/Input";

import {
  StatusMessage,
} from "../ui/StatusMessage/StatusMessage";

import {
  Pagination,
} from "../ui/Pagination/Pagination";

import {
  useProjectsPage,
} from "../../hooks/useProjectsPage";

import {
  readProjectPageQuery,
} from "../../utils/projectPageQuery";

import "./FeaturedWork.css";

const filters = [
  "All",
  "Angular",
  "React",
] as const;

const pageSizeOptions = [
  ...new Set([
    1,
    2,
    5,
    10,
    25,
    PROJECT_QUERY_LIMITS.defaultPageSize,
  ]),
]
  .filter(
    (size) =>
      size <= PROJECT_QUERY_LIMITS.maxPageSize,
  )
  .sort((a, b) => a - b);

function focusSearchInput() {
  document
    .getElementById("project-search")
    ?.focus();
}

export function FeaturedWork() {
  const [
    searchParams,
    setSearchParams,
  ] = useSearchParams();

  const query =
    readProjectPageQuery(searchParams);

  const {
    page,
    pageSize,
    technology: selectedFilter,
  } = query;

  // Preserve the raw input for typing.
  const searchQuery =
    searchParams.get("search") ?? "";

  const { state, retry } =
    useProjectsPage(query);

  function updateFilter(
    filter: ProjectTechnologyFilter,
  ) {
    const nextParams =
      new URLSearchParams(searchParams);

    if (filter === "All") {
      nextParams.delete("technology");
    } else {
      nextParams.set(
        "technology",
        filter,
      );
    }

    nextParams.delete("page");

    setSearchParams(nextParams);
  }

  function updateSearch(value: string) {
    const nextParams =
      new URLSearchParams(searchParams);

    if (value === "") {
      nextParams.delete("search");
    } else {
      nextParams.set("search", value);
    }

    nextParams.delete("page");

    setSearchParams(nextParams, {
      replace: true,
    });
  }

  function updatePage(nextPage: number) {
    const nextParams =
      new URLSearchParams(searchParams);

    if (
      nextPage ===
      PROJECT_QUERY_LIMITS.defaultPage
    ) {
      nextParams.delete("page");
    } else {
      nextParams.set(
        "page",
        String(nextPage),
      );
    }

    setSearchParams(nextParams);
  }

  function updatePageSize(
    nextPageSize: number,
  ) {
    const nextParams =
      new URLSearchParams(searchParams);

    if (
      nextPageSize ===
      PROJECT_QUERY_LIMITS.defaultPageSize
    ) {
      nextParams.delete("pageSize");
    } else {
      nextParams.set(
        "pageSize",
        String(nextPageSize),
      );
    }

    nextParams.delete("page");

    setSearchParams(nextParams);
  }

  function resetFilters() {
    const nextParams =
      new URLSearchParams(searchParams);

    nextParams.delete("technology");
    nextParams.delete("search");
    nextParams.delete("page");

    setSearchParams(nextParams);
  }

  const hasActiveFilters =
    selectedFilter !== "All" ||
    searchQuery !== "";

  const availablePageSizes =
    [...new Set([
      ...pageSizeOptions,
      pageSize,
    ])].sort((a, b) => a - b);

  return (
    <section
      id="work"
      className="featured-work"
      aria-labelledby="work-heading"
      tabIndex={-1}
    >
      <p className="work-eyebrow">Case studies</p>

      <h2 id="work-heading">Problems solved, with results</h2>

      <p className="work-intro">
        What was broken, what I built and what changed.
      </p>

      {/* Technology filters */}

      <div
        className="work-filters"
        role="group"
        aria-label="Filter projects by technology"
      >
        {filters.map((filter) => (
          <button
            key={filter}
            type="button"
            className={
              selectedFilter === filter
                ? "filter-button active"
                : "filter-button"
            }
            aria-pressed={
              selectedFilter === filter
            }
            onClick={() =>
              updateFilter(filter)
            }
          >
            {filter}
          </button>
        ))}
      </div>

      {/* Search controls */}

      <div className="work-search">
        <div className="search-controls">
          <Input
            id="project-search"
            label="Search Projects"
            type="search"
            placeholder="Search projects..."
            value={searchQuery}
            maxLength={
              PROJECT_QUERY_LIMITS.maxSearchLength
            }
            onChange={(event) =>
              updateSearch(
                event.target.value,
              )
            }
            containerClassName="project-search-field"
          />

          {searchQuery !== "" && (
            <Button
              variant="secondary"
              size="medium"
              aria-label="Clear project search"
              onClick={() => {
                updateSearch("");
                focusSearchInput();
              }}
            >
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Results toolbar */}

      <div className="work-results-bar">
        {state.status === "success" && (
          <p
            className="work-count"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            Showing {state.data.items.length}
            {" of "}
            {state.data.pagination.total}
            {" matching projects"}
          </p>
        )}

        {hasActiveFilters && (
          <Button
            variant="secondary"
            size="small"
            onClick={() => {
              resetFilters();
              focusSearchInput();
            }}
          >
            Reset Filters
          </Button>
        )}

        <div className="work-page-size">
          <label htmlFor="project-page-size">
            Projects per page
          </label>

          <select
            id="project-page-size"
            value={pageSize}
            onChange={(event) =>
              updatePageSize(
                Number(event.target.value),
              )
            }
          >
            {availablePageSizes.map(
              (size) => (
                <option
                  key={size}
                  value={size}
                >
                  {size}
                </option>
              ),
            )}
          </select>
        </div>
      </div>

      {/* Loading and error states */}

      {state.status === "loading" && (
        <StatusMessage
          status="loading"
          message="Loading projects..."
          description="Retrieving project information."
        />
      )}

      {state.status === "error" && (
        <StatusMessage
          status="error"
          message="Unable to load projects."
          description="Something went wrong while retrieving projects. Please try again."
          onRetry={retry}
        />
      )}

      {/* Successful response */}

      {state.status === "success" && (
        <>
          {state.data.pagination.total === 0 ? (
            <StatusMessage
              status="empty"
              message="No matching projects found."
              description="Try another search term or filter."
            />
          ) : state.data.items.length === 0 ? (
            <StatusMessage
              status="empty"
              message="No projects on this page."
              description="Return to an earlier page or the first page."
            />
          ) : (
            <div className="work-grid">
              {state.data.items.map(
                (project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                  />
                ),
              )}
            </div>
          )}

          <Pagination
            pagination={
              state.data.pagination
            }
            onPageChange={updatePage}
          />

          {page >
            state.data.pagination.totalPages &&
            state.data.pagination.total === 0 &&
            page !==
              PROJECT_QUERY_LIMITS.defaultPage && (
              <Button
                variant="secondary"
                onClick={() =>
                  updatePage(1)
                }
              >
                Go to First Page
              </Button>
            )}
        </>
      )}
    </section>
  );
}
