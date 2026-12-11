
import {
  describe,
  it,
  expect,
} from "vitest";

import {
  isRecord,
  isProject,
  isProjectList,
  isContactFieldErrors,
  isContactSubmissionResponse,
} from "./apiGuards";

const project = {
  id: 2,
  title: "Runtime Configuration Manager",
  description: "Environment configuration",
  technologies: ["React", "TypeScript"],
  highlights: ["Configuration loading"],
};

describe("API runtime guards", () => {
  it("rejects non-record values", () => {
    for (const value of [
      null,
      undefined,
      [],
      "invalid",
      123,
    ]) {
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

    expect(isProject(invalidProject))
      .toBe(false);

    expect(isProjectList([
      project,
      invalidProject,
    ])).toBe(false);

    expect(isProject({
      ...project,
      id: "2",
    })).toBe(false);
  });

  it("accepts a valid contact success response", () => {
    expect(isContactSubmissionResponse({
      success: true,
      message: "Message received.",
      submissionId: "demo-123",
    })).toBe(true);
  });

  it("rejects success without a valid submission ID", () => {
    expect(isContactSubmissionResponse({
      success: true,
      message: "Message received.",
    })).toBe(false);

    expect(isContactSubmissionResponse({
      success: true,
      message: "Message received.",
      submissionId: "",
    })).toBe(false);
  });

  it("accepts a validation failure", () => {
    expect(isContactSubmissionResponse({
      success: false,
      code: "VALIDATION_ERROR",
      message: "Invalid fields.",
      errors: {
        email: "Invalid email address.",
      },
    })).toBe(true);

    expect(isContactFieldErrors({}))
      .toBe(true);
  });

  it("rejects unsupported validation errors", () => {
    expect(isContactFieldErrors({
      phone: "Invalid phone number.",
    })).toBe(false);

    expect(isContactFieldErrors({
      email: 123,
    })).toBe(false);

    expect(isContactFieldErrors({
      constructor: "Unexpected key",
    })).toBe(false);
  });

  it("handles server errors and unknown codes", () => {
    expect(isContactSubmissionResponse({
      success: false,
      code: "SERVER_ERROR",
      message: "Please try again.",
    })).toBe(true);

    expect(isContactSubmissionResponse({
      success: false,
      code: "UNKNOWN_ERROR",
      message: "Unexpected error.",
    })).toBe(false);
  });
});

it("rejects invalid numeric project IDs", () => {
  for (const id of [
    0,
    -1,
    1.5,
    NaN,
    Infinity,
    Number.MAX_SAFE_INTEGER + 1,
  ]) {
    expect(
      isProject({
        ...project,
        id,
      })
    ).toBe(false);
  }
});

it("recognizes rate-limited contact responses", () => {
  expect(
    isContactSubmissionResponse({
      success: false,
      code: "RATE_LIMITED",
      message: "Please try again later.",
    })
  ).toBe(true);
});