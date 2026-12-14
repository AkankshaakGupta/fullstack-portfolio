
import {
  describe,
  it,
  expect,
  vi,
  afterEach,
} from "vitest";

import {
  renderHook,
  act,
  waitFor,
} from "@testing-library/react";

import type {
  ProjectPageQuery,
} from "@portfolio/contracts";

import {
  useProjectsPage,
} from "./useProjectsPage";

import {
  setupFetchMock,
  jsonResponse,
  pendingUntilAborted,
} from "../test/apiTestUtils";

import {
  createProjectPage,
} from "../test/fixtures/projectPage";

import {
  createProjectFixtures,
} from "../test/fixtures/projects";

import {
  createDeferred,
} from "../test/helpers/deferred";

const fetchMock = setupFetchMock();

const projects = createProjectFixtures();

const defaultQuery: ProjectPageQuery = {
  page: 1,
  pageSize: 10,
  search: "",
  technology: "All",
};

afterEach(() => {
  vi.useRealTimers();
});

describe("useProjectsPage", () => {
  it("loads the initial project page", async () => {
    const page = createProjectPage(projects);

    fetchMock.mockResolvedValueOnce(
      jsonResponse(page),
    );

    const { result } = renderHook(() =>
      useProjectsPage(defaultQuery),
    );

    expect(result.current.state.status)
      .toBe("loading");

    await waitFor(() => {
      expect(result.current.state)
        .toEqual({
          status: "success",
          data: page,
        });
    });
  });

  it("does not refetch an unchanged query", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        createProjectPage(projects),
      ),
    );

    const { result, rerender } = renderHook(
      ({ query }) => useProjectsPage(query),
      {
        initialProps: {
          query: defaultQuery,
        },
      },
    );

    await waitFor(() => {
      expect(result.current.state.status)
        .toBe("success");
    });

    rerender({
      query: { ...defaultQuery },
    });

    expect(fetchMock)
      .toHaveBeenCalledTimes(1);
  });

  it("debounces rapid search changes", async () => {
    vi.useFakeTimers();

    fetchMock.mockImplementation(
      pendingUntilAborted,
    );

    const { rerender } = renderHook(
      ({ query }) => useProjectsPage(query),
      {
        initialProps: {
          query: defaultQuery,
        },
      },
    );

    expect(fetchMock)
      .toHaveBeenCalledTimes(1);

    rerender({
      query: {
        ...defaultQuery,
        search: "R",
      },
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(100);
    });

    rerender({
      query: {
        ...defaultQuery,
        search: "Re",
      },
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(100);
    });

    rerender({
      query: {
        ...defaultQuery,
        search: "React",
      },
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(299);
    });

    expect(fetchMock)
      .toHaveBeenCalledTimes(1);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });

    expect(fetchMock)
      .toHaveBeenCalledTimes(2);

    const requestUrl = new URL(
      String(fetchMock.mock.calls[1][0]),
      "http://localhost",
    );

    expect(
      requestUrl.searchParams.get("search"),
    ).toBe("React");
  });

  it("aborts the previous page request", async () => {
    fetchMock.mockImplementation(
      pendingUntilAborted,
    );

    const { rerender } = renderHook(
      ({ query }) => useProjectsPage(query),
      {
        initialProps: {
          query: defaultQuery,
        },
      },
    );

    const firstSignal =
      fetchMock.mock.calls[0][1]?.signal;

    expect(firstSignal?.aborted)
      .toBe(false);

    rerender({
      query: {
        ...defaultQuery,
        page: 2,
      },
    });

    expect(firstSignal?.aborted)
      .toBe(true);

    expect(fetchMock)
      .toHaveBeenCalledTimes(2);
  });

  it("ignores an obsolete successful response", async () => {
    const first = createDeferred<Response>();

    const second = createDeferred<Response>();

    fetchMock
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise);

    const { result, rerender } = renderHook(
      ({ query }) => useProjectsPage(query),
      {
        initialProps: {
          query: defaultQuery,
        },
      },
    );

    rerender({
      query: {
        ...defaultQuery,
        technology: "React",
      },
    });

    const latestPage = createProjectPage([
      projects[1],
    ]);

    await act(async () => {
      second.resolve(
        jsonResponse(latestPage),
      );
    });

    expect(result.current.state)
      .toEqual({
        status: "success",
        data: latestPage,
      });

    await act(async () => {
      first.resolve(
        jsonResponse(
          createProjectPage(projects),
        ),
      );
    });

    expect(result.current.state)
      .toEqual({
        status: "success",
        data: latestPage,
      });
  });

  it("exposes pending search state until debouncing completes", async () => {
    vi.useFakeTimers();

    fetchMock.mockImplementation(
      pendingUntilAborted,
    );

    const { result, rerender } = renderHook(
      ({ query }) => useProjectsPage(query),
      {
        initialProps: {
          query: defaultQuery,
        },
      },
    );

    rerender({
      query: {
        ...defaultQuery,
        search: "React",
      },
    });

    expect(result.current.isSearchPending).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(300);
    });

    expect(result.current.isSearchPending).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const requestUrl = new URL(
      String(fetchMock.mock.calls[1][0]),
      "http://localhost",
    );

    expect(
      requestUrl.searchParams.get("search"),
    ).toBe("React");
  });

  it("recovers after a temporary request failure", async () => {
    const page = createProjectPage(projects);

    fetchMock
      .mockRejectedValueOnce(
        new Error("Network unavailable"),
      )
      .mockResolvedValueOnce(
        jsonResponse(page),
      );

    const { result } = renderHook(() =>
      useProjectsPage(defaultQuery),
    );

    await waitFor(() => {
      expect(result.current.state.status)
        .toBe("error");
    });

    act(() => {
      result.current.retry();
    });

    await waitFor(() => {
      expect(result.current.state)
        .toEqual({
          status: "success",
          data: page,
        });
    });

    expect(fetchMock)
      .toHaveBeenCalledTimes(2);
  });
});
