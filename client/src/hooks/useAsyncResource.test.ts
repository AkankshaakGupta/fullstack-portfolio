/* eslint-disable @typescript-eslint/no-unused-vars */

import {
  describe,
  it,
  expect,
  vi,
} from "vitest";

import {
  act,
  renderHook,
  waitFor,
} from "@testing-library/react";

import { useAsyncResource } from "./useAsyncResource";

function deferred<T>() {
  let resolve!: (value: T) => void;

  const promise = new Promise<T>((complete) => {
    resolve = complete;
  });

  return { promise, resolve };
}

describe("useAsyncResource", () => {
  it("moves from loading to success", async () => {
  const request = deferred<string>();

  const load = () => request.promise;

  const { result } = renderHook(() =>
    useAsyncResource(load)
  );

  expect(result.current.state.status)
    .toBe("loading");

  await act(async () => {
    request.resolve("Project data");
  });

  expect(result.current.state).toEqual({
    status: "success",
    data: "Project data",
  });
});

  it("handles an error and retries successfully", async () => {
    const load = vi.fn<
      (signal: AbortSignal) => Promise<string>
    >()
      .mockRejectedValueOnce(new Error("Failed"))
      .mockResolvedValueOnce("Recovered");

    const { result } = renderHook(() =>
      useAsyncResource(load)
    );

    await waitFor(() => {
      expect(result.current.state.status)
        .toBe("error");
    });

    act(() => {
      result.current.retry();
    });

    await waitFor(() => {
      expect(result.current.state).toEqual({
        status: "success",
        data: "Recovered",
      });
    });

    expect(load).toHaveBeenCalledTimes(2);
  });

  it("ignores an obsolete response", async () => {
    const first = deferred<string>();
    const second = deferred<string>();

    const firstLoader = vi.fn(
      (_signal: AbortSignal) => first.promise
    );

    const secondLoader = vi.fn((
      _signal: AbortSignal
    ) => second.promise);

    const { result, rerender } = renderHook(
      ({ load }: {
        load: (
          signal: AbortSignal
        ) => Promise<string>;
      }) => useAsyncResource(load),
      {
        initialProps: {
          load: firstLoader,
        },
      }
    );

    rerender({ load: secondLoader });

    expect(firstLoader.mock.calls[0]?.[0].aborted)
      .toBe(true);

    await act(async () => {
      second.resolve("Project 2");
    });

    await act(async () => {
      first.resolve("Obsolete project 1");
    });

    expect(result.current.state).toEqual({
      status: "success",
      data: "Project 2",
    });
  });

  it("aborts a request on unmount", () => {
    const request = deferred<string>();

    const load = vi.fn(
      (_signal: AbortSignal) => request.promise
    );

    const { unmount } = renderHook(() =>
      useAsyncResource(load)
    );

    const signal = load.mock.calls[0]?.[0];

    expect(signal?.aborted).toBe(false);

    unmount();

    expect(signal?.aborted).toBe(true);
  });
});
