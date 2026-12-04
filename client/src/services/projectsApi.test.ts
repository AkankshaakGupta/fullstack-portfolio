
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
