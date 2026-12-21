import { describe, it, expect } from "vitest";

import { screen, within } from "@testing-library/react";

import { useLocation, Routes, Route } from "react-router";

import { ProjectCard } from "./ProjectCard";

import { renderWithProviders } from "../../test/renderWithProviders";

import { createReactProject } from "../../test/fixtures/projects";

function renderProjectCard(project = createReactProject(), route = "/") {
  return {
    project,

    ...renderWithProviders(<ProjectCard project={project} />, { route }),
  };
}

function NavigationProbe() {
  const location = useLocation();

  return (
    <>
      <output data-testid="current-path">{location.pathname}</output>

      <output data-testid="portfolio-search">
        {location.state?.portfolioSearch ?? ""}
      </output>
    </>
  );
}

describe("ProjectCard — rendering", () => {
  it("renders the project title", () => {
    const { project } = renderProjectCard();

    expect(
      screen.getByRole("heading", {
        level: 3,
        name: project.title,
      }),
    ).toBeInTheDocument();
  });

  it("renders the project description", () => {
    const { project } = renderProjectCard();

    expect(screen.getByText(project.description)).toBeVisible();
  });

  it("renders all project technologies", () => {
    const { project } = renderProjectCard();

    for (const technology of project.technologies) {
      expect(screen.getByText(technology, { exact: true })).toBeVisible();
    }
  });

  it("renders the project inside an article", () => {
    const { project } = renderProjectCard();

    const article = screen.getByRole("article");

    expect(
      within(article).getByRole("heading", {
        name: project.title,
      }),
    ).toBeInTheDocument();
  });

  it("renders the correct project details link", () => {
    const { project } = renderProjectCard();

    const link = screen.getByRole("link", {
      name: `Open Project: ${project.title}`,
    });

    expect(link).toHaveAttribute("href", `/projects/${project.id}`);
  });
});

describe("ProjectCard — navigation", () => {
  it("navigates to the selected project route", async () => {
    const project = createReactProject();

    const { user } = renderWithProviders(
      <Routes>
        <Route path="/" element={<ProjectCard project={project} />} />

        <Route path="/projects/:id" element={<NavigationProbe />} />
      </Routes>,
    );

    await user.click(
      screen.getByRole("link", {
        name: `Open Project: ${project.title}`,
      }),
    );

    expect(screen.getByTestId("current-path")).toHaveTextContent(
      `/projects/${project.id}`,
    );
  });

  it("preserves search, filter and pagination parameters", async () => {
    const project = createReactProject();

    const search = "?technology=React&search=configuration&page=2&pageSize=5";

    const { user } = renderWithProviders(
      <Routes>
        <Route path="/" element={<ProjectCard project={project} />} />

        <Route path="/projects/:id" element={<NavigationProbe />} />
      </Routes>,

      {
        route: `/${search}`,
      },
    );

    await user.click(
      screen.getByRole("link", {
        name: `Open Project: ${project.title}`,
      }),
    );

    expect(screen.getByTestId("portfolio-search")).toHaveTextContent(search);
  });

  it("preserves unrelated URL parameters", async () => {
    const project = createReactProject();

    const { user } = renderWithProviders(
      <Routes>
        <Route path="/" element={<ProjectCard project={project} />} />

        <Route path="/projects/:id" element={<NavigationProbe />} />
      </Routes>,

      {
        route: "/?source=portfolio&page=2",
      },
    );

    await user.click(
      screen.getByRole("link", {
        name: `Open Project: ${project.title}`,
      }),
    );

    expect(screen.getByTestId("portfolio-search")).toHaveTextContent(
      "?source=portfolio&page=2",
    );
  });
});

describe("ProjectCard — edge cases", () => {
  it("supports an empty technology collection", () => {
    const project = createReactProject({
      technologies: [],
    });

    renderProjectCard(project);

    expect(
      screen.getByRole("heading", {
        name: project.title,
      }),
    ).toBeVisible();

    expect(
      screen.getByRole("link", {
        name: `Open Project: ${project.title}`,
      }),
    ).toBeVisible();
  });

  it("renders updated project information", () => {
    const project = createReactProject();

    const { rerender } = renderProjectCard(project);

    const updatedProject = {
      ...project,
      title: "Updated Project",
      description: "Updated project description.",
    };

    rerender(<ProjectCard project={updatedProject} />);

    expect(
      screen.getByRole("heading", {
        name: updatedProject.title,
      }),
    ).toBeVisible();

    expect(screen.getByText(updatedProject.description)).toBeVisible();

    expect(
      screen.queryByRole("heading", {
        name: project.title,
      }),
    ).not.toBeInTheDocument();

    const article = screen.getByRole("article", {
      name: updatedProject.title,
    });

    expect(article).toBeInTheDocument();

    const technologies = within(article).getByRole("list", {
      name: "Project technologies",
    });

    expect(
      within(technologies)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(project.technologies);
  });
});

describe("ProjectCard — results and links", () => {
  it("keeps metrics for the project page and shows the source link", () => {
    renderProjectCard({
      ...createReactProject(),
      metrics: [{ value: "40%", label: "faster page loads" }],
      repositoryUrl: "https://github.com/example/repo",
      technologies: ["A", "B", "C", "D", "E", "F", "G", "H"],
    });

    expect(
      within(screen.getByRole("list", { name: "Project technologies" }))
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["A", "B", "C", "D", "E", "F", "+2 more"]);

    expect(screen.queryByText("40%")).not.toBeInTheDocument();
    expect(screen.queryByText("faster page loads")).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /source code for .* on github/i }),
    ).toHaveAttribute("href", "https://github.com/example/repo");
  });

  it("omits the source link when absent", () => {
    renderProjectCard();

    expect(document.querySelector("dl")).toBeNull();
    expect(
      screen.queryByRole("link", { name: /source code/i }),
    ).not.toBeInTheDocument();
  });
});

describe("ProjectCard — context line", () => {
  it("shows where the work was done and its status above the title", () => {
    renderProjectCard({
      ...createReactProject(),
      context: "Verifone · Production",
    });

    const context = screen.getByText("Verifone · Production");
    const heading = screen.getByRole("heading", { level: 3 });

    expect(
      context.compareDocumentPosition(heading) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("omits the context line when absent", () => {
    renderProjectCard();

    expect(document.querySelector(".work-context")).toBeNull();
  });
});

describe("ProjectCard — single action", () => {
  it("has no details toggle and links straight to the project page", async () => {
    const { user, project } = renderProjectCard();

    expect(screen.queryByRole("button")).not.toBeInTheDocument();

    await user.tab();

    expect(
      screen.getByRole("link", { name: `Open Project: ${project.title}` }),
    ).toHaveFocus();
  });
});
