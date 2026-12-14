
import {
  describe,
  it,
  expect,
} from "vitest";

import {
  getProjects,
  getProjectById,
} from "./projectsApi";

import {
  sampleProject,
  jsonResponse,
  setupFetchMock,
} from "../test/apiTestUtils";

import {
  PROJECT_QUERY_LIMITS,
  type ProjectPageQuery,
} from "@portfolio/contracts";

import {
  getProjectsPage,
} from "./projectsApi";

import {
  createProjectPage,
} from "../test/fixtures/projectPage";

import {
  createProjectFixtures,
} from "../test/fixtures/projects";

const fetchMock = setupFetchMock();

describe("Projects API", () => {
  it("retrieves a valid project list", async () => {
    const controller = new AbortController();

    fetchMock.mockResolvedValueOnce(
      jsonResponse([sampleProject])
    );

    const result = await getProjects(
      controller.signal
    );

    expect(result).toEqual([sampleProject]);

    expect(fetchMock)
      .toHaveBeenCalledTimes(1);

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/projects",
      expect.objectContaining({
        signal: controller.signal,
      })
    );
  });

  it("retrieves an individual project", async () => {
    const controller = new AbortController();

    fetchMock.mockResolvedValueOnce(
      jsonResponse(sampleProject)
    );

    const result = await getProjectById(
      "2",
      controller.signal
    );

    expect(result).toEqual(sampleProject);

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/projects/2",
      expect.objectContaining({
        signal: controller.signal,
      })
    );
  });

  it.each([
    {
      label: "non-array response",
      body: {
        projects: [],
      },
    },
    {
      label: "invalid project entry",
      body: [
        {
          id: "invalid-id",
          title: "Invalid project",
        },
      ],
    },
  ])(
    "rejects a project list containing $label",
    async ({ body }) => {
      fetchMock.mockResolvedValueOnce(
        jsonResponse(body)
      );

      await expect(
        getProjects()
      ).rejects.toThrow();
    }
  );

  it("rejects invalid project details", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        id: 2,
        title: "Incomplete project",
      })
    );

    await expect(
      getProjectById("2")
    ).rejects.toThrow();
  });

  it.each([400, 404, 500])(
    "preserves HTTP status %i in project errors",
    async (status) => {
      fetchMock.mockResolvedValueOnce(
        jsonResponse(
          {
            message: "Request failed",
          },
          status
        )
      );

      await expect(
        getProjectById("2")
      ).rejects.toMatchObject({
        status,
      });
    }
  );
});


describe("getProjectsPage", () => {
  const query: ProjectPageQuery = {
    page: 1,
    pageSize:
      PROJECT_QUERY_LIMITS.defaultPageSize,
    search: "",
    technology: "All",
  };

  it("returns a valid paginated response", async () => {
    const page = createProjectPage(
      createProjectFixtures(),
    );

    fetchMock.mockResolvedValueOnce(
      jsonResponse(page),
    );

    await expect(
      getProjectsPage(query),
    ).resolves.toEqual(page);
  });

  it("encodes query parameters", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        createProjectPage([]),
      ),
    );

    await getProjectsPage({
      ...query,
      search: "C++ & React",
    });

    const input =
      fetchMock.mock.calls[0][0];

    const url = new URL(
      String(input),
      "http://localhost",
    );

    expect(url.pathname)
      .toBe("/api/projects/page");

    expect(
      url.searchParams.get("search"),
    ).toBe("C++ & React");
  });

  it("forwards the abort signal", async () => {
    const controller =
      new AbortController();

    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        createProjectPage([]),
      ),
    );

    await getProjectsPage(
      query,
      controller.signal,
    );

    expect(fetchMock)
      .toHaveBeenCalledWith(
        expect.any(String),
        {
          signal: controller.signal,
        },
      );
  });

  it("rejects malformed responses", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        items: [],
      }),
    );

    await expect(
      getProjectsPage(query),
    ).rejects.toThrow(
      "Invalid paginated projects response",
    );
  });

  it("rejects inconsistent pagination metadata", async () => {
    const page = createProjectPage([]);

    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        ...page,
        pagination: {
          ...page.pagination,
          totalPages: 100,
        },
      }),
    );

    await expect(
      getProjectsPage(query),
    ).rejects.toThrow(
      "Invalid paginated projects response",
    );
  });

  it("rejects an unexpected response page", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        createProjectPage([], {
          page: 2,
        }),
      ),
    );

    await expect(
      getProjectsPage(query),
    ).rejects.toThrow(
      "Unexpected pagination metadata",
    );
  });

  it.each([400, 429, 500])(
    "handles HTTP %s",
    async (status) => {
      fetchMock.mockResolvedValueOnce(
        jsonResponse(
          {
            message: "Request failed",
          },
          status,
        ),
      );

      await expect(
        getProjectsPage(query),
      ).rejects.toMatchObject({
        name: "ProjectApiError",
        status,
      });
    },
  );
});
