
import {
  useCallback,
  useEffect,
  useState,
} from "react";

import type {
  ProjectPageQuery,
} from "@portfolio/contracts";

import {
  getProjectsPage,
} from "../services/projectsApi";

import {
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

  const { state, retry } =
    useAsyncResource(load);

  return {
    state,
    retry,
    isSearchPending,
  };
}
