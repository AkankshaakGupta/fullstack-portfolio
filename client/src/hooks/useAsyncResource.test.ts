
import {
  describe,
  it,
  expect,
  vi,
} from "vitest";

import {
  renderHook,
  act,
  waitFor,
} from "@testing-library/react";

import type {
  Project,
} from "@portfolio/contracts";

import {
  useAsyncResource,
} from "./useAsyncResource";

import {
  createDeferred,
} from "../test/helpers/deferred";

import {
  createAngularProject,
  createProjectFixtures,
  createReactProject,
} from "../test/fixtures/projects";

type ProjectLoader = (
  signal: AbortSignal
) => Promise<Project[]>;

describe("useAsyncResource — resource states", () => {
  it("starts in the loading state", async () => {
    const pending = createDeferred<Project[]>();

    const load = vi.fn<ProjectLoader>()
      .mockReturnValue(pending.promise);

    const { result } = renderHook(
      () => useAsyncResource(load)
    );

    expect(result.current.state.status)
      .toBe("loading");

    expect(load)
      .toHaveBeenCalledTimes(1);

    await act(async () => {
      pending.resolve([]);
    });
  });

  it("returns data after a successful request", async () => {
    const projects = createProjectFixtures();

    const load = vi.fn<ProjectLoader>()
      .mockResolvedValue(projects);

    const { result } = renderHook(
      () => useAsyncResource(load)
    );

    await waitFor(() => {
      expect(result.current.state)
        .toMatchObject({
          status: "success",
          data: projects,
        });
    });
  });

  it("treats an empty array as successful data", async () => {
    const load = vi.fn<ProjectLoader>()
      .mockResolvedValue([]);

    const { result } = renderHook(
      () => useAsyncResource(load)
    );

    await waitFor(() => {
      expect(result.current.state)
        .toMatchObject({
          status: "success",
          data: [],
        });
    });
  });

  it("enters the error state when loading fails", async () => {
    const load = vi.fn<ProjectLoader>()
      .mockRejectedValue(
        new Error("Unable to load projects")
      );

    const { result } = renderHook(
      () => useAsyncResource(load)
    );

    await waitFor(() => {
      expect(result.current.state.status)
        .toBe("error");
    });
  });
});


describe("useAsyncResource — retry", () => {
  it("recovers after a failed loading attempt", async () => {
    const projects = createProjectFixtures();

    const pending = createDeferred<Project[]>();

    const load = vi.fn<ProjectLoader>()
      .mockRejectedValueOnce(
        new Error("Temporary failure")
      )
      .mockReturnValueOnce(pending.promise);

    const { result } = renderHook(
      () => useAsyncResource(load)
    );

    await waitFor(() => {
      expect(result.current.state.status)
        .toBe("error");
    });

    await act(async () => {
      result.current.retry();
    });

    expect(result.current.state.status)
      .toBe("loading");

    expect(load)
      .toHaveBeenCalledTimes(2);

    await act(async () => {
      pending.resolve(projects);
    });

    expect(result.current.state)
      .toMatchObject({
        status: "success",
        data: projects,
      });
  });
});


describe("useAsyncResource — loader identity", () => {
  it("does not reload when the loader identity is unchanged",
    async () => {
      const projects = createProjectFixtures();

      const load = vi.fn<ProjectLoader>()
        .mockResolvedValue(projects);

      const { result, rerender } = renderHook(
        ({ loader }) =>
          useAsyncResource(loader),
        {
          initialProps: {
            loader: load,
          },
        }
      );

      await waitFor(() => {
        expect(result.current.state.status)
          .toBe("success");
      });

      rerender({
        loader: load,
      });

      expect(load)
        .toHaveBeenCalledTimes(1);

      expect(result.current.state.status)
        .toBe("success");
    }
  );
});


describe("useAsyncResource — cancellation", () => {
  it("aborts the active request when the hook unmounts",
    async () => {
      const pending = createDeferred<Project[]>();

      const load = vi.fn<ProjectLoader>()
        .mockReturnValue(pending.promise);

      const { unmount } = renderHook(
        () => useAsyncResource(load)
      );

      const signal = load.mock.calls[0][0];

      expect(signal.aborted)
        .toBe(false);

      unmount();

      expect(signal.aborted)
        .toBe(true);

      await act(async () => {
        pending.resolve([]);
      });
    }
  );

  it("aborts the previous request when the loader changes",
    async () => {
      const first = createDeferred<Project[]>();

      const second = createDeferred<Project[]>();

      const firstLoader = vi.fn<ProjectLoader>()
        .mockReturnValue(first.promise);

      const secondLoader = vi.fn<ProjectLoader>()
        .mockReturnValue(second.promise);

      const { result, rerender } = renderHook(
        ({ loader }) =>
          useAsyncResource(loader),
        {
          initialProps: {
            loader: firstLoader,
          },
        }
      );

      const firstSignal =
        firstLoader.mock.calls[0][0];

      rerender({
        loader: secondLoader,
      });

      expect(firstSignal.aborted)
        .toBe(true);

      expect(secondLoader)
        .toHaveBeenCalledTimes(1);

      const secondSignal =
        secondLoader.mock.calls[0][0];

      expect(secondSignal.aborted)
        .toBe(false);

      expect(result.current.state.status)
        .toBe("loading");

      await act(async () => {
        second.resolve([
          createReactProject(),
        ]);
      });

      await act(async () => {
        first.resolve([
          createAngularProject(),
        ]);
      });
    }
  );
});


describe("useAsyncResource — race conditions", () => {
  it("ignores an obsolete successful response", async () => {
    const angularProjects = [
      createAngularProject(),
    ];

    const reactProjects = [
      createReactProject(),
    ];

    const first = createDeferred<Project[]>();

    const second = createDeferred<Project[]>();

    const firstLoader = vi.fn<ProjectLoader>()
      .mockReturnValue(first.promise);

    const secondLoader = vi.fn<ProjectLoader>()
      .mockReturnValue(second.promise);

    const { result, rerender } = renderHook(
      ({ loader }) =>
        useAsyncResource(loader),
      {
        initialProps: {
          loader: firstLoader,
        },
      }
    );

    rerender({
      loader: secondLoader,
    });

    await act(async () => {
      second.resolve(reactProjects);
    });

    expect(result.current.state)
      .toMatchObject({
        status: "success",
        data: reactProjects,
      });

    // The obsolete request finishes later.
    await act(async () => {
      first.resolve(angularProjects);
    });

    // Current data must remain unchanged.
    expect(result.current.state)
      .toMatchObject({
        status: "success",
        data: reactProjects,
      });
  });

  it("ignores an obsolete rejected response", async () => {
    const projects = [
      createReactProject(),
    ];

    const first = createDeferred<Project[]>();

    const second = createDeferred<Project[]>();

    const firstLoader = vi.fn<ProjectLoader>()
      .mockReturnValue(first.promise);

    const secondLoader = vi.fn<ProjectLoader>()
      .mockReturnValue(second.promise);

    const { result, rerender } = renderHook(
      ({ loader }) =>
        useAsyncResource(loader),
      {
        initialProps: {
          loader: firstLoader,
        },
      }
    );

    rerender({
      loader: secondLoader,
    });

    await act(async () => {
      second.resolve(projects);
    });

    expect(result.current.state)
      .toMatchObject({
        status: "success",
        data: projects,
      });

    await act(async () => {
      first.reject(
        new Error("Obsolete request failed")
      );
    });

    expect(result.current.state)
      .toMatchObject({
        status: "success",
        data: projects,
      });
  });
});
