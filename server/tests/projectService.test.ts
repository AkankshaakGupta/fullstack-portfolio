
import {
  describe,
  it,
  expect,
} from "vitest";

import {
  listProjects,
  findProjectDetails,
} from "../src/services/projectService.js";

describe("Project service", () => {
  it("returns the existing project collection", () => {
    const projects = listProjects();

    expect(Array.isArray(projects))
      .toBe(true);

    expect(
      projects.map((project) => project.id)
    ).toEqual(
      expect.arrayContaining([1, 2, 3])
    );
  });

  it("returns the requested project", () => {
    const result = findProjectDetails("2");

    expect(result).toMatchObject({
      status: "success",

      project: {
        id: 2,
      },
    });
  });

  it("handles a valid ID that does not exist", () => {
    const result = findProjectDetails("99");

    expect(result).toEqual({
      status: "not-found",
    });
  });

  it.each([
    "0",
    "-1",
    "01",
    "1.5",
    "abc",
    "1e2",
    " 2",
    "9007199254740992",
  ])(
    "rejects invalid project ID: %s",
    (id) => {
      expect(
        findProjectDetails(id)
      ).toEqual({
        status: "invalid-id",
      });
    }
  );
});
