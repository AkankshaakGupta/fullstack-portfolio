
import { describe, it, expect } from "vitest";

import { filterProjects } from "./projectFilters";

const projects = [
  {
    id: 1,
    title: "Multiple Partial Capture",
    description: "Payment capture workflow",
    technologies: ["Angular", "TypeScript"],
  },
  {
    id: 2,
    title: "Runtime Configuration Manager",
    description: "Environment configuration",
    technologies: ["React", "TypeScript"],
  },
  {
    id: 3,
    title: "Transaction List Optimization",
    description: "Large dataset pagination",
    technologies: ["Angular", "RxJS"],
  },
];

describe("filterProjects", () => {
  it("returns all projects without filters", () => {
    expect(
      filterProjects(projects, "", "All")
    ).toEqual(projects);
  });

  it("filters projects by technology", () => {
    const result = filterProjects(
      projects,
      "",
      "Angular"
    );

    expect(result.map((project) => project.id))
      .toEqual([1, 3]);
  });

  it("searches project titles", () => {
    const result = filterProjects(
      projects,
      "configuration",
      "All"
    );

    expect(result).toEqual([projects[1]]);
  });

  it("searches project descriptions", () => {
    const result = filterProjects(
      projects,
      "pagination",
      "All"
    );

    expect(result).toEqual([projects[2]]);
  });

  it("searches project technologies", () => {
    const result = filterProjects(
      projects,
      "typescript",
      "All"
    );

    expect(result.map((project) => project.id))
      .toEqual([1, 2]);
  });

  it("ignores search case and surrounding whitespace", () => {
    const result = filterProjects(
      projects,
      "  REACT  ",
      "All"
    );

    expect(result).toEqual([projects[1]]);
  });

  it("combines technology and search filters", () => {
    const result = filterProjects(
      projects,
      "pagination",
      "Angular"
    );

    expect(result).toEqual([projects[2]]);
  });

  it("returns an empty array when filters do not match", () => {
    expect(
      filterProjects(projects, "React", "Angular")
    ).toEqual([]);
  });

  it("handles an empty project collection", () => {
    expect(
      filterProjects([], "", "All")
    ).toEqual([]);
  });

  it("preserves original project references and input order", () => {
    const original = structuredClone(projects);

    const result = filterProjects(
      projects,
      "",
      "Angular"
    );

    expect(result[0]).toBe(projects[0]);

    expect(result[1]).toBe(projects[2]);

    expect(projects).toEqual(original);
  });
});
