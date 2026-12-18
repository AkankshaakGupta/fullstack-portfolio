import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";

import {
  PORTFOLIO_PROJECTS,
  queryProjects,
  type ProjectPageQuery,
} from "@portfolio/contracts";

import { useProjectsPage } from "./useProjectsPage";
import { useProject } from "./useProject";

vi.mock("../data/bundledProjects", async () => ({
  bundledProjects: (await import("@portfolio/contracts"))
    .PORTFOLIO_PROJECTS,
}));

const query: ProjectPageQuery = {
  page: 1,
  pageSize: 10,
  search: "",
  technology: "All",
};

const fetchMock = vi.fn<typeof fetch>();
beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  fetchMock.mockReset();
  vi.restoreAllMocks();
});

const first = PORTFOLIO_PROJECTS[0];

describe("bundled project fallback", () => {
  it("renders bundled projects before the API responds", () => {
    fetchMock.mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useProjectsPage(query));

    expect(result.current.state).toEqual({
      status: "success",
      data: queryProjects(PORTFOLIO_PROJECTS, query),
    });
  });

  it("replaces bundled projects with the API response", async () => {
    const remote = {
      ...queryProjects(PORTFOLIO_PROJECTS, query),
      items: [{ ...first, title: "From API" }],
    };
    fetchMock.mockResolvedValue(Response.json(remote));

    const { result } = renderHook(() => useProjectsPage(query));

    await waitFor(() => {
      expect(result.current.state).toEqual({
        status: "success",
        data: remote,
      });
    });
  });

  it("keeps bundled projects when the API fails", async () => {
    const errorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    fetchMock.mockRejectedValue(new Error("offline"));

    const { result } = renderHook(() => useProjectsPage(query));

    await waitFor(() => expect(errorSpy).toHaveBeenCalled());
    expect(result.current.state.status).toBe("success");
  });

  it("renders a bundled project detail instantly", () => {
    fetchMock.mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useProject(String(first.id)));

    expect(result.current.state).toEqual({
      status: "success",
      project: first,
    });
  });

  it("keeps the bundled project detail when the API fails", async () => {
    const errorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    fetchMock.mockRejectedValue(new Error("offline"));

    const { result } = renderHook(() => useProject(String(first.id)));

    await waitFor(() => expect(errorSpy).toHaveBeenCalled());
    expect(result.current.state).toEqual({
      status: "success",
      project: first,
    });
  });
});
