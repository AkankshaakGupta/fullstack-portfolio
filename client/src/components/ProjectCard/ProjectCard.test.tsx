
import {
  describe,
  it,
  expect,
} from "vitest";

import {
  screen,
  within,
} from "@testing-library/react";

import {
  useLocation,
  Routes,
  Route,
} from "react-router";

import {
  ProjectCard,
} from "./ProjectCard";

import {
  renderWithProviders,
} from "../../test/renderWithProviders";

import {
  createAngularProject,
  createReactProject,
} from "../../test/fixtures/projects";

function renderProjectCard(
  project = createReactProject(),
  route = "/",
) {
  return {
    project,

    ...renderWithProviders(
      <ProjectCard project={project} />,
      { route },
    ),
  };
}

function NavigationProbe() {
  const location = useLocation();

  return (
    <>
      <output data-testid="current-path">
        {location.pathname}
      </output>

      <output data-testid="portfolio-search">
        {location.state?.portfolioSearch ?? ""}
      </output>
    </>
  );
}


describe("ProjectCard — rendering", () => {
  it("renders the project title", () => {
    const { project } =
      renderProjectCard();

    expect(
      screen.getByRole("heading", {
        level: 3,
        name: project.title,
      }),
    ).toBeInTheDocument();
  });

  it("renders the project description", () => {
    const { project } =
      renderProjectCard();

    expect(
      screen.getByText(
        project.description,
      ),
    ).toBeVisible();
  });

  it("renders all project technologies", () => {
    const { project } =
      renderProjectCard();

    for (
      const technology of
      project.technologies
    ) {
      expect(
        screen.getByText(
          technology,
          { exact: true },
        ),
      ).toBeVisible();
    }
  });

  it("renders the project inside an article", () => {
    const { project } =
      renderProjectCard();

    const article =
      screen.getByRole("article");

    expect(
      within(article).getByRole(
        "heading",
        {
          name: project.title,
        },
      ),
    ).toBeInTheDocument();
  });

  it("renders the correct project details link", () => {
    const { project } =
      renderProjectCard();

    const link = screen.getByRole(
      "link",
      {
        name: `Open Project: ${project.title}`,
      },
    );

    expect(link).toHaveAttribute(
      "href",
      `/projects/${project.id}`,
    );
  });
});


describe("ProjectCard — disclosure interactions", () => {
  it("starts in the collapsed state", () => {
    renderProjectCard();

    const button = screen.getByRole(
      "button",
      { name: "View Details" },
    );

    expect(button).toHaveAttribute(
      "aria-expanded",
      "false",
    );

    expect(
      screen.queryByRole("heading", {
        name: "Key Contributions",
      }),
    ).not.toBeInTheDocument();
  });

  it("expands the contributions section", async () => {
    const { user } =
      renderProjectCard();

    await user.click(
      screen.getByRole("button", {
        name: "View Details",
      }),
    );

    expect(
      screen.getByRole("heading", {
        name: "Key Contributions",
      }),
    ).toBeVisible();

    expect(
      screen.getByRole("button", {
        name: "Hide Details",
      }),
    ).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("renders all contribution items", async () => {
    const { user, project } =
      renderProjectCard();

    await user.click(
      screen.getByRole("button", {
        name: "View Details",
      }),
    );

    const list =
      screen.getByRole("list");

    expect(
      within(list).getAllByRole(
        "listitem",
      ),
    ).toHaveLength(
      project.highlights.length,
    );

    for (
      const highlight of
      project.highlights
    ) {
      expect(
        within(list).getByText(
          highlight,
        ),
      ).toBeVisible();
    }
  });

  it("collapses the expanded section", async () => {
    const { user } =
      renderProjectCard();

    await user.click(
      screen.getByRole("button", {
        name: "View Details",
      }),
    );

    await user.click(
      screen.getByRole("button", {
        name: "Hide Details",
      }),
    );

    expect(
      screen.queryByRole("heading", {
        name: "Key Contributions",
      }),
    ).not.toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "View Details",
      }),
    ).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("supports repeated expansion and collapse", async () => {
    const { user } =
      renderProjectCard();

    for (let index = 0; index < 3; index++) {
      await user.click(
        screen.getByRole("button", {
          name: "View Details",
        }),
      );

      expect(
        screen.getByRole("button", {
          name: "Hide Details",
        }),
      ).toHaveAttribute(
        "aria-expanded",
        "true",
      );

      await user.click(
        screen.getByRole("button", {
          name: "Hide Details",
        }),
      );

      expect(
        screen.getByRole("button", {
          name: "View Details",
        }),
      ).toHaveAttribute(
        "aria-expanded",
        "false",
      );
    }
  });
});


describe("ProjectCard — accessibility", () => {
  it("connects the button to its controlled content", () => {
    renderProjectCard();

    const button = screen.getByRole(
      "button",
      { name: "View Details" },
    );

    const detailsId =
      button.getAttribute(
        "aria-controls",
      );

    expect(detailsId).toBeTruthy();

    const details =
      document.getElementById(
        detailsId!,
      );

    expect(details)
      .toBeInTheDocument();

    expect(details)
      .not.toBeVisible();
  });

  it("reveals the controlled content when expanded", async () => {
    const { user } =
      renderProjectCard();

    const button = screen.getByRole(
      "button",
      { name: "View Details" },
    );

    const detailsId =
      button.getAttribute(
        "aria-controls",
      );

    const details =
      document.getElementById(
        detailsId!,
      );

    await user.click(button);

    expect(details).toBeVisible();
  });

  it("supports Enter keyboard activation", async () => {
    const { user } =
      renderProjectCard();

    await user.tab();

    const button = screen.getByRole(
      "button",
      { name: "View Details" },
    );

    expect(button).toHaveFocus();

    await user.keyboard("{Enter}");

    expect(button).toHaveAttribute(
      "aria-expanded",
      "true",
    );

    expect(button).toHaveFocus();
  });

  it("supports Space keyboard activation", async () => {
    const { user } =
      renderProjectCard();

    await user.tab();

    await user.keyboard(" ");

    expect(
      screen.getByRole("button", {
        name: "Hide Details",
      }),
    ).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("provides a logical keyboard tab order", async () => {
    const { user, project } =
      renderProjectCard();

    await user.tab();

    expect(
      screen.getByRole("button", {
        name: "View Details",
      }),
    ).toHaveFocus();

    await user.tab();

    expect(
      screen.getByRole("link", {
        name: `Open Project: ${project.title}`,
      }),
    ).toHaveFocus();
  });
});


describe("ProjectCard — independent state", () => {
  it("expands only the selected card", async () => {
    const angularProject =
      createAngularProject();

    const reactProject =
      createReactProject();

    const { user } =
      renderWithProviders(
        <>
          <ProjectCard
            project={angularProject}
          />

          <ProjectCard
            project={reactProject}
          />
        </>,
      );

    const [angularCard, reactCard] =
      screen.getAllByRole("article");

    await user.click(
      within(angularCard).getByRole(
        "button",
        { name: "View Details" },
      ),
    );

    expect(
      within(angularCard).getByRole(
        "button",
        { name: "Hide Details" },
      ),
    ).toHaveAttribute(
      "aria-expanded",
      "true",
    );

    expect(
      within(reactCard).getByRole(
        "button",
        { name: "View Details" },
      ),
    ).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("generates unique controlled content IDs", () => {
    const project =
      createReactProject();

    renderWithProviders(
      <>
        <ProjectCard project={project} />
        <ProjectCard project={project} />
      </>,
    );

    const [first, second] =
      screen.getAllByRole(
        "button",
        { name: "View Details" },
      );

    const firstId =
      first.getAttribute("aria-controls");

    const secondId =
      second.getAttribute("aria-controls");

    expect(firstId).toBeTruthy();

    expect(secondId).toBeTruthy();

    expect(firstId)
      .not.toBe(secondId);
  });
});


describe("ProjectCard — navigation", () => {
  it("navigates to the selected project route", async () => {
    const project =
      createReactProject();

    const { user } =
      renderWithProviders(
        <Routes>
          <Route
            path="/"
            element={
              <ProjectCard
                project={project}
              />
            }
          />

          <Route
            path="/projects/:id"
            element={<NavigationProbe />}
          />
        </Routes>,
      );

    await user.click(
      screen.getByRole("link", {
        name: `Open Project: ${project.title}`,
      }),
    );

    expect(
      screen.getByTestId(
        "current-path",
      ),
    ).toHaveTextContent(
      `/projects/${project.id}`,
    );
  });

  it("preserves search, filter and pagination parameters", async () => {
    const project =
      createReactProject();

    const search =
      "?technology=React&search=configuration&page=2&pageSize=5";

    const { user } =
      renderWithProviders(
        <Routes>
          <Route
            path="/"
            element={
              <ProjectCard
                project={project}
              />
            }
          />

          <Route
            path="/projects/:id"
            element={<NavigationProbe />}
          />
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

    expect(
      screen.getByTestId(
        "portfolio-search",
      ),
    ).toHaveTextContent(search);
  });

  it("preserves unrelated URL parameters", async () => {
    const project =
      createReactProject();

    const { user } =
      renderWithProviders(
        <Routes>
          <Route
            path="/"
            element={
              <ProjectCard
                project={project}
              />
            }
          />

          <Route
            path="/projects/:id"
            element={<NavigationProbe />}
          />
        </Routes>,

        {
          route:
            "/?source=portfolio&page=2",
        },
      );

    await user.click(
      screen.getByRole("link", {
        name: `Open Project: ${project.title}`,
      }),
    );

    expect(
      screen.getByTestId(
        "portfolio-search",
      ),
    ).toHaveTextContent(
      "?source=portfolio&page=2",
    );
  });
});


describe("ProjectCard — edge cases", () => {
  it("supports an empty technology collection", () => {
    const project =
      createReactProject({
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

  it("supports an empty contributions collection", async () => {
    const project =
      createReactProject({
        highlights: [],
      });

    const { user } =
      renderProjectCard(project);

    await user.click(
      screen.getByRole("button", {
        name: "View Details",
      }),
    );

    expect(
      screen.getByRole("heading", {
        name: "Key Contributions",
      }),
    ).toBeVisible();

    expect(
      screen.queryAllByRole("listitem"),
    ).toHaveLength(0);
  });

  it("renders updated project information", () => {
    const project =
      createReactProject();

    const { rerender } =
      renderProjectCard(project);

    const updatedProject = {
      ...project,
      title: "Updated Project",
      description:
        "Updated project description.",
    };

    rerender(
      <ProjectCard
        project={updatedProject}
      />,
    );

    expect(
      screen.getByRole("heading", {
        name: updatedProject.title,
      }),
    ).toBeVisible();

    expect(
      screen.getByText(
        updatedProject.description,
      ),
    ).toBeVisible();

    expect(
      screen.queryByRole("heading", {
        name: project.title,
      }),
    ).not.toBeInTheDocument();
  });
});
