import { describe, it, expect } from "vitest";

import {
  isRecord,
  isProject,
  isProjectList,
  isContactFieldErrors,
  isContactSubmissionResponse,
  isProjectPageResponse,
} from "./apiGuards";

import { createProjectPage } from "../test/fixtures/projectPage";

const project = {
  id: 2,
  title: "Runtime Configuration Manager",
  description: "Environment configuration",
  technologies: ["React", "TypeScript"],
  highlights: ["Configuration loading"],
};

describe("API runtime guards", () => {
  it("rejects non-record values", () => {
    for (const value of [null, undefined, [], "invalid", 123]) {
      expect(isRecord(value)).toBe(false);
    }
  });

  it("accepts valid projects and collections", () => {
    expect(isProject(project)).toBe(true);
    expect(isProjectList([project])).toBe(true);
    expect(isProjectList([])).toBe(true);
  });

  it("rejects malformed project data", () => {
    const invalidProject = {
      ...project,
      technologies: ["React", 123],
    };

    expect(isProject(invalidProject)).toBe(false);

    expect(isProjectList([project, invalidProject])).toBe(false);

    expect(
      isProject({
        ...project,
        id: "2",
      }),
    ).toBe(false);
  });

  it("accepts same-origin diagrams and rejects unsafe or incomplete ones", () => {
    const diagram = { src: "/images/flow.svg", alt: "Flow", caption: "Note" };

    expect(isProject({ ...project, diagram })).toBe(true);
    expect(
      isProject({
        ...project,
        diagram: { ...diagram, src: "https://x.io/a.svg" },
      }),
    ).toBe(false);
    expect(
      isProject({ ...project, diagram: { ...diagram, src: "//x.io/a.svg" } }),
    ).toBe(false);
    expect(isProject({ ...project, diagram: { ...diagram, alt: "" } })).toBe(
      false,
    );
  });

  it("validates impact and testing types", () => {
    expect(isProject({ ...project, impact: ["a"], testing: ["b"] })).toBe(true);
    expect(isProject({ ...project, impact: [1] })).toBe(false);
    expect(isProject({ ...project, testing: "b" })).toBe(false);
  });

  it("accepts complete facts and rejects incomplete ones", () => {
    const facts = { company: "Acme", role: "Engineer", status: "Live" };

    expect(isProject({ ...project, facts })).toBe(true);
    expect(isProject({ ...project, facts: { ...facts, status: 1 } })).toBe(
      false,
    );
  });

  it("accepts a valid contact success response", () => {
    expect(
      isContactSubmissionResponse({
        success: true,
        message: "Message received.",
        submissionId: "demo-123",
      }),
    ).toBe(true);
  });

  it("rejects success without a valid submission ID", () => {
    expect(
      isContactSubmissionResponse({
        success: true,
        message: "Message received.",
      }),
    ).toBe(false);

    expect(
      isContactSubmissionResponse({
        success: true,
        message: "Message received.",
        submissionId: "",
      }),
    ).toBe(false);
  });

  it("accepts a validation failure", () => {
    expect(
      isContactSubmissionResponse({
        success: false,
        code: "VALIDATION_ERROR",
        message: "Invalid fields.",
        errors: {
          email: "Invalid email address.",
        },
      }),
    ).toBe(true);

    expect(isContactFieldErrors({})).toBe(true);
  });

  it("rejects unsupported validation errors", () => {
    expect(
      isContactFieldErrors({
        phone: "Invalid phone number.",
      }),
    ).toBe(false);

    expect(
      isContactFieldErrors({
        email: 123,
      }),
    ).toBe(false);

    expect(
      isContactFieldErrors({
        constructor: "Unexpected key",
      }),
    ).toBe(false);
  });

  it("handles server errors and unknown codes", () => {
    expect(
      isContactSubmissionResponse({
        success: false,
        code: "SERVER_ERROR",
        message: "Please try again.",
      }),
    ).toBe(true);

    expect(
      isContactSubmissionResponse({
        success: false,
        code: "UNKNOWN_ERROR",
        message: "Unexpected error.",
      }),
    ).toBe(false);
  });
});

it("rejects invalid numeric project IDs", () => {
  for (const id of [0, -1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    expect(
      isProject({
        ...project,
        id,
      }),
    ).toBe(false);
  }
});

it("recognizes rate-limited contact responses", () => {
  expect(
    isContactSubmissionResponse({
      success: false,
      code: "RATE_LIMITED",
      message: "Please try again later.",
    }),
  ).toBe(true);

  expect(
    isContactSubmissionResponse({
      success: false,
      code: "IDEMPOTENCY_CONFLICT",
      message: "Key was already used.",
    }),
  ).toBe(true);

  expect(
    isContactSubmissionResponse({
      success: false,
      code: "INVALID_IDEMPOTENCY_KEY",
      message: "Invalid key.",
    }),
  ).toBe(true);
});

describe("Paginated project response guard", () => {
  const validPage = createProjectPage([project]);

  it("accepts a valid response", () => {
    expect(isProjectPageResponse(validPage)).toBe(true);
  });

  it("accepts an empty successful response", () => {
    expect(isProjectPageResponse(createProjectPage([]))).toBe(true);
  });

  it.each([
    null,
    undefined,
    [],
    {},
    { items: [] },
    { items: [], pagination: null },
  ])("rejects malformed response %j", (response) => {
    expect(isProjectPageResponse(response)).toBe(false);
  });

  it.each([
    { page: 0 },
    { pageSize: 0 },
    { total: -1 },
    { totalPages: -1 },
    { totalPages: 10 },
    { total: "1" },
    { hasNextPage: true },
    { hasPreviousPage: true },
  ])("rejects invalid metadata %j", (metadata) => {
    expect(
      isProjectPageResponse({
        ...validPage,

        pagination: {
          ...validPage.pagination,
          ...metadata,
        },
      }),
    ).toBe(false);
  });

  it("rejects malformed project objects", () => {
    expect(
      isProjectPageResponse({
        ...validPage,
        items: [{ id: 1 }],
      }),
    ).toBe(false);
  });

  it("rejects more items than the page size", () => {
    const response = createProjectPage([project, { ...project, id: 3 }], {
      pageSize: 1,
      total: 2,
    });

    expect(isProjectPageResponse(response)).toBe(false);
  });
});

describe("Project optional fields guard", () => {
  it("accepts valid metrics and http links", () => {
    expect(
      isProject({
        ...project,
        context: "Verifone · Production",
        metrics: [{ value: "3", label: "releases" }],
        repositoryUrl: "https://github.com/example/repo",
        liveUrl: "https://example.com/",
      }),
    ).toBe(true);
  });

  it("rejects malformed metrics and unsafe links", () => {
    expect(isProject({ ...project, metrics: [{ value: 3, label: "x" }] })).toBe(
      false,
    );
    expect(
      isProject({ ...project, repositoryUrl: "javascript:alert(1)" }),
    ).toBe(false);
    expect(isProject({ ...project, liveUrl: "not a url" })).toBe(false);
    expect(isProject({ ...project, context: 42 })).toBe(false);
  });
});
