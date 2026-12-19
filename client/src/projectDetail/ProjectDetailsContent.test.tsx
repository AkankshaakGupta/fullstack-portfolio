import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";
import { Routes, Route } from "react-router";

import { ProjectDetailsContent } from "./ProjectDetailsContent";
import { renderWithProviders } from "../test/renderWithProviders";
import { createReactProject } from "../test/fixtures/projects";
import { useProject } from "../hooks/useProject";

vi.mock("../hooks/useProject", () => ({ useProject: vi.fn() }));

function renderProjectPage(project: ReturnType<typeof createReactProject>) {
  vi.mocked(useProject).mockReturnValue({
    state: { status: "success", project },
    retry: vi.fn(),
  } as unknown as ReturnType<typeof useProject>);

  return renderWithProviders(
    <Routes>
      <Route path="/projects/:id" element={<ProjectDetailsContent />} />
    </Routes>,
    { route: `/projects/${project.id}` },
  );
}

describe("ProjectDetailsContent — case study", () => {
  it("shows the problem and my role when provided", () => {
    renderProjectPage(
      createReactProject({
        problem: "Lists were slow to search.",
        role: "Built search and filters.",
      }),
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "Problem" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Lists were slow to search.")).toBeVisible();
    expect(
      screen.getByRole("heading", { level: 2, name: "My role" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Built search and filters.")).toBeVisible();
  });

  it("omits the case study headings when there is no problem or role", () => {
    renderProjectPage(createReactProject());

    expect(
      screen.queryByRole("heading", { name: "Problem" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "My role" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Key Contributions" }),
    ).toBeInTheDocument();
  });
});
