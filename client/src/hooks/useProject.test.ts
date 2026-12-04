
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

import { useProject } from "./useProject";

import {
  sampleProject,
  jsonResponse,
  setupFetchMock,
  pendingUntilAborted,
} from "../test/apiTestUtils";

const fetchMock = setupFetchMock();

describe("useProject", () => {
  it("loads an individual project successfully", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(sampleProject)
    );

    const { result } = renderHook(
      () => useProject("2")
    );

    expect(result.current.state.status)
      .toBe("loading");

    await waitFor(() => {
      expect(result.current.state)
        .toMatchObject({
          status: "success",
          project: sampleProject,
        });
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/projects/2",
      expect.objectContaining({
        signal: expect.any(AbortSignal),
      })
    );
  });

  it.each([
    {
      status: 400,
      message: "Invalid project ID.",
    },
    {
      status: 404,
      message:
        "The requested project does not exist.",
    },
  ])(
    "handles HTTP $status without offering retry",
    async ({ status, message }) => {
      fetchMock.mockResolvedValueOnce(
        jsonResponse(
          {
            message: "Request failed",
          },
          status
        )
      );

      const { result } = renderHook(
        () => useProject("99")
      );

      await waitFor(() => {
        expect(result.current.state)
          .toMatchObject({
            status: "error",
            message,
            canRetry: false,
          });
      });
    }
  );

  it("allows retry after a server failure", async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse(
          {
            message: "Server error",
          },
          500
        )
      )
      .mockResolvedValueOnce(
        jsonResponse(sampleProject)
      );

    const { result } = renderHook(
      () => useProject("2")
    );

    await waitFor(() => {
      expect(result.current.state)
        .toMatchObject({
          status: "error",
          canRetry: true,
        });
    });

    act(() => {
      result.current.retry();
    });

    await waitFor(() => {
      expect(result.current.state)
        .toMatchObject({
          status: "success",
          project: sampleProject,
        });
    });

    expect(fetchMock)
      .toHaveBeenCalledTimes(2);
  });

  it("cancels the previous request when the project ID changes", async () => {
    fetchMock
      .mockImplementationOnce(
        pendingUntilAborted
      )
      .mockResolvedValueOnce(
        jsonResponse(sampleProject)
      );

    const { result, rerender } = renderHook(
      ({ id }) => useProject(id),
      {
        initialProps: {
          id: "1",
        },
      }
    );

    const firstSignal =
      fetchMock.mock.calls[0]?.[1]?.signal;

    expect(firstSignal?.aborted)
      .toBe(false);

    rerender({
      id: "2",
    });

    expect(firstSignal?.aborted)
      .toBe(true);

    await waitFor(() => {
      expect(result.current.state)
        .toMatchObject({
          status: "success",
          project: sampleProject,
        });
    });

    expect(fetchMock)
      .toHaveBeenCalledTimes(2);

    expect(fetchMock)
      .toHaveBeenLastCalledWith(
        "/api/projects/2",
        expect.objectContaining({
          signal: expect.any(AbortSignal),
        })
      );
  });
});
