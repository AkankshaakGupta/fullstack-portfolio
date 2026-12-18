
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  queryProjects,
  type ProjectPageQuery,
  type ProjectPageResponse,
} from "@portfolio/contracts";

import { bundledProjects } from "../data/bundledProjects";

import {
  getProjectsPage,
} from "../services/projectsApi";

import {
  type AsyncResourceState,
  useAsyncResource,
} from "./useAsyncResource";

const SEARCH_DEBOUNCE_MS = 300;

export function useProjectsPage(
  query: ProjectPageQuery,
) {
  const {
    page,
    pageSize,
    search,
    technology,
  } = query;

  const [debouncedSearch, setDebouncedSearch] =
    useState(search);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
    };
  }, [search]);

  const isSearchPending =
    search !== debouncedSearch;

  const load = useCallback(
    async (signal: AbortSignal) => {
      // Wait for the latest search value.
      if (isSearchPending) {
        return new Promise<never>(
          (_resolve, reject) => {
            if (signal.aborted) {
              reject(signal.reason);
              return;
            }

            signal.addEventListener(
              "abort",
              () => reject(signal.reason),
              { once: true },
            );
          },
        );
      }

      return getProjectsPage(
        {
          page,
          pageSize,
          search: debouncedSearch,
          technology,
        },
        signal,
      );
    },
    [
      page,
      pageSize,
      debouncedSearch,
      technology,
      isSearchPending,
    ],
  );

  const { state: remoteState, retry } =
    useAsyncResource(load);

  // Bundled projects render instantly while
  // the API (which can cold-start) responds.
  const bundled = useMemo(
    () =>
      bundledProjects.length === 0
        ? null
        : queryProjects(bundledProjects, {
            page,
            pageSize,
            search,
            technology,
          }),
    [page, pageSize, search, technology],
  );

  const state: AsyncResourceState<ProjectPageResponse> =
    bundled === null ||
    (remoteState.status === "success" &&
      !isSearchPending)
      ? remoteState
      : { status: "success", data: bundled };

  useEffect(() => {
    if (
      bundled !== null &&
      remoteState.status === "error"
    ) {
      console.error(
        "Using bundled projects; API failed:",
        remoteState.error,
      );
    }
  }, [bundled, remoteState]);

  return {
    state,
    retry,
    isSearchPending,
  };
}
