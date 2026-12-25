import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { screen } from "@testing-library/react";

import { AppRoutes } from "./AppRoutes";
import { ThemeProvider } from "./components/context/ThemeProvider";
import { renderWithProviders } from "./test/renderWithProviders";
import { createProjectFixtures } from "./test/fixtures/projects";
import { setupFetchMock, jsonResponse } from "./test/apiTestUtils";
import { installMatchMediaMock } from "./test/mocks/matchMediaMock";
import { respondWithProjectPage } from "./test/mocks/projectPageApiMock";
import { findAxeViolations } from "./test/axe";

const fetchMock = setupFetchMock();

beforeEach(() => {
  installMatchMediaMock(false);
});

afterEach(() => {
  vi.unstubAllGlobals();
  delete document.documentElement.dataset.theme;
});

function renderApplication(route: string) {
  const projects = createProjectFixtures();

  fetchMock.mockImplementation(async (input) => {
    const url = new URL(String(input), "http://localhost");

    if (url.pathname === "/api/projects/page") {
      return respondWithProjectPage(input, projects);
    }

    const project = projects.find(
      (item) => url.pathname === `/api/projects/${item.id}`,
    );

    if (project) {
      return jsonResponse(project);
    }

    throw new Error(`Unexpected API request: ${url.pathname}`);
  });

  return {
    projects,
    ...renderWithProviders(
      <ThemeProvider>
        <AppRoutes />
      </ThemeProvider>,
      { route },
    ),
  };
}

describe("Application — automated accessibility checks", () => {
  it("finds no axe violations on the homepage", async () => {
    const { container, projects } = renderApplication("/");

    await screen.findByRole("heading", { name: projects[0].title });

    expect(await findAxeViolations(container)).toEqual([]);
  });

  it("finds no axe violations on a project page", async () => {
    const [project] = createProjectFixtures();
    const { container } = renderApplication(`/projects/${project.id}`);

    // The details page is a lazy chunk, so allow time for its first import.
    await screen.findByRole(
      "heading",
      { level: 1, name: project.title },
      { timeout: 10_000 },
    );

    expect(await findAxeViolations(container)).toEqual([]);
  });
});
