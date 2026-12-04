
import {
  describe,
  it,
  expect,
} from "vitest";

import {
  renderHook,
  waitFor,
  act,
} from "@testing-library/react";

import { useProjects } from "./useProjects";

import {
  sampleProject,
  jsonResponse,
  setupFetchMock,
  pendingUntilAborted,
} from "../test/apiTestUtils";

const fetchMock = setupFetchMock();

describe("useProjects", () => {
  it("transitions from loading to success", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse([sampleProject])
    );

    const { result } = renderHook(
      () => useProjects()
    );

    expect(result.current.status)
      .toBe("loading");

    await waitFor(() => {
      expect(result.current.status)
        .toBe("success");
    });

    expect(result.current.projects)
      .toEqual([sampleProject]);
  });

  it("handles an empty project list successfully", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse([])
    );

    const { result } = renderHook(
      () => useProjects()
    );

    await waitFor(() => {
      expect(result.current.status)
        .toBe("success");
    });

    expect(result.current.projects)
      .toEqual([]);
  });

  it("recovers from a request failure after retry", async () => {
    fetchMock
      .mockRejectedValueOnce(
        new Error("Network failure")
      )
      .mockResolvedValueOnce(
        jsonResponse([sampleProject])
      );

    const { result } = renderHook(
      () => useProjects()
    );

    await waitFor(() => {
      expect(result.current.status)
        .toBe("error");
    });

    act(() => {
      result.current.retry();
    });

    await waitFor(() => {
      expect(result.current.status)
        .toBe("success");
    });

    expect(result.current.projects)
      .toEqual([sampleProject]);

    expect(fetchMock)
      .toHaveBeenCalledTimes(2);
  });

  it("aborts an active request on unmount", async () => {
    fetchMock.mockImplementationOnce(
      pendingUntilAborted
    );

    const { unmount } = renderHook(
      () => useProjects()
    );

    expect(fetchMock)
      .toHaveBeenCalledTimes(1);

    const signal =
      fetchMock.mock.calls[0]?.[1]?.signal;

    expect(signal?.aborted).toBe(false);

    await act(async () => {
      unmount();
    });

    expect(signal?.aborted).toBe(true);
  });
});
