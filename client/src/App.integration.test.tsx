import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

import { screen, act, waitFor, within } from "@testing-library/react";

import { AppRoutes } from "./AppRoutes";

import { ThemeProvider } from "./components/context/ThemeProvider";

import { renderWithProviders } from "./test/renderWithProviders";

import {
  createProjectFixtures,
  createReactProject,
} from "./test/fixtures/projects";

import { createDeferred } from "./test/helpers/deferred";

import { setupFetchMock, jsonResponse } from "./test/apiTestUtils";
import { installMatchMediaMock } from "./test/mocks/matchMediaMock";

import { respondWithProjectPage } from "./test/mocks/projectPageApiMock";
import { createProjectPage } from "./test/fixtures/projectPage";
import { HOME_PAGE_SIZE } from "./utils/projectPageQuery";

const fetchMock = setupFetchMock();

beforeEach(() => {
  installMatchMediaMock(false);
});

afterEach(() => {
  vi.unstubAllGlobals();

  delete document.documentElement.dataset.theme;
});

function renderApplication(route = "/") {
  return renderWithProviders(
    <ThemeProvider>
      <AppRoutes />
    </ThemeProvider>,
    { route },
  );
}

describe("Application — homepage", () => {
  it("sets homepage title, description, social tags, and canonical URL", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(createProjectPage([], { pageSize: HOME_PAGE_SIZE })),
    );

    renderApplication();

    await screen.findByText("No matching projects found.");

    await waitFor(() => {
      expect(document.title).toBe("Akanksha Gupta | Frontend Engineer");
    });

    expect(
      document.head.querySelector('meta[name="description"]'),
    ).toHaveAttribute(
      "content",
      "Akanksha Gupta is a frontend engineer who ships reliable fintech UIs in React, Angular and TypeScript, with 3.5+ years of payment workflows, tests and accessibility.",
    );
    expect(
      document.head.querySelector('meta[property="og:title"]'),
    ).toHaveAttribute("content", document.title);
    expect(
      document.head.querySelector('meta[name="twitter:card"]'),
    ).toHaveAttribute("content", "summary_large_image");
    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute(
      "content",
      "index, follow",
    );
    expect(
      document.head.querySelector('link[rel="canonical"]'),
    ).toHaveAttribute("href", `${window.location.origin}/`);
  });

  it("lists case-study tools and links experience to case studies", () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(createProjectPage([], { pageSize: HOME_PAGE_SIZE })),
    );

    renderApplication();

    const group = screen
      .getByRole("heading", { level: 3, name: "Testing & quality" })
      .closest("article") as HTMLElement;

    expect(
      within(group)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(
      expect.arrayContaining([
        "Spectator",
        "React Testing Library",
        "Supertest",
        "Maven",
      ]),
    );
    expect(
      screen.queryByRole("heading", { level: 3, name: "Soft skills" }),
    ).not.toBeInTheDocument();

    const experience = screen.getByRole("region", { name: "Experience" });

    expect(
      within(experience).getByRole("heading", {
        level: 3,
        name: "Career break · Gurugram, India",
      }),
    ).toBeInTheDocument();
    expect(
      within(experience)
        .getAllByRole("link", { name: /^Case study/ })
        .map((link) => link.getAttribute("href")),
    ).toEqual(expect.arrayContaining(["/projects/1", "/projects/2"]));
  });

  it("leads At a glance with the rating and on-time delivery figures", () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(createProjectPage([], { pageSize: HOME_PAGE_SIZE })),
    );

    renderApplication();

    const glance = screen.getByRole("region", { name: "At a glance" });
    const values = within(glance)
      .getAllByRole("definition")
      .map((item) => item.textContent);

    expect(values).toEqual(["3.5+", "5/5", ">95%", "691"]);
    expect(
      within(glance).getByText("Outstanding Contributor rating, FY2024"),
    ).toBeInTheDocument();
    expect(
      within(glance).queryByText(/production checks/i),
    ).not.toBeInTheDocument();
  });

  it("supports skipping navigation directly to focused main content", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(createProjectPage([], { pageSize: HOME_PAGE_SIZE })),
    );

    const { user } = renderApplication();
    const skipLink = screen.getByRole("link", {
      name: "Skip to main content",
    });

    await user.tab();

    expect(skipLink).toHaveFocus();

    await user.keyboard("{Enter}");

    expect(window.location.hash).toBe("#main-content");
    expect(screen.getByRole("main")).toHaveFocus();
  });

  it("displays loading followed by the project list", async () => {
    const projects = createProjectFixtures();

    const pending = createDeferred<Response>();

    fetchMock.mockReturnValueOnce(pending.promise);

    renderApplication();

    expect(screen.getByText("Loading projects...")).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: projects[0].title,
      }),
    ).not.toBeInTheDocument();

    await act(async () => {
      pending.resolve(
        jsonResponse(createProjectPage(projects, { pageSize: HOME_PAGE_SIZE })),
      );
    });

    for (const project of projects) {
      expect(
        screen.getByRole("heading", {
          name: project.title,
        }),
      ).toBeInTheDocument();
    }

    expect(screen.queryByText("Loading projects...")).not.toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/projects/page?page=1&pageSize=4&search=&technology=All",
      expect.objectContaining({
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it("displays an empty state for an empty project list", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(createProjectPage([], { pageSize: HOME_PAGE_SIZE })),
    );

    renderApplication();

    expect(
      await screen.findByText("No matching projects found."),
    ).toBeInTheDocument();

    expect(screen.getByText("Showing 0 of 0 projects")).toBeInTheDocument();
  });

  it("allows recovery after a project loading failure", async () => {
    const projects = createProjectFixtures();

    fetchMock
      .mockResolvedValueOnce(jsonResponse({ message: "Server error" }, 500))
      .mockResolvedValueOnce(
        jsonResponse(createProjectPage(projects, { pageSize: HOME_PAGE_SIZE })),
      );

    const { user } = renderApplication();
    const main = screen.getByRole("main");

    expect(
      await screen.findByText("Unable to load projects."),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", {
        name: "Try Again",
      }),
    );

    expect(
      await screen.findByRole("heading", {
        name: projects[0].title,
      }),
    ).toBeInTheDocument();

    expect(screen.getByRole("main")).toBe(main);
    expect(screen.getAllByRole("main")).toHaveLength(1);

    expect(
      screen.queryByText("Unable to load projects."),
    ).not.toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe("Application — project details", () => {
  it("loads project details from a direct URL", async () => {
    const project = createReactProject({
      id: 2,
    });

    const pending = createDeferred<Response>();

    fetchMock.mockReturnValueOnce(pending.promise);
    renderApplication("/projects/2");

    const main = screen.getByRole("main");

    expect(main).toHaveAttribute("id", "main-content");

    expect(await screen.findByText("Loading project...")).toBeInTheDocument();

    expect(screen.getByRole("main")).toBe(main);
    expect(screen.getAllByRole("main")).toHaveLength(1);

    await act(async () => {
      pending.resolve(jsonResponse(project));
    });

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: project.title,
      }),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(document.title).toBe(`${project.title} | Akanksha Gupta`);
    });

    expect(
      document.head.querySelector('meta[name="description"]'),
    ).toHaveAttribute("content", project.description);
    expect(
      document.head.querySelector('meta[property="og:type"]'),
    ).toHaveAttribute("content", "article");
    expect(
      document.head.querySelector('meta[property="og:url"]'),
    ).toHaveAttribute(
      "content",
      `${window.location.origin}/projects/${project.id}`,
    );
    expect(
      document.head.querySelector('link[rel="canonical"]'),
    ).toHaveAttribute(
      "href",
      `${window.location.origin}/projects/${project.id}`,
    );

    expect(screen.getByText(project.description)).toBeInTheDocument();

    for (const technology of project.technologies) {
      expect(
        screen.getByText(technology, {
          exact: true,
        }),
      ).toBeInTheDocument();
    }

    for (const highlight of project.highlights) {
      expect(screen.getByText(highlight)).toBeInTheDocument();
    }

    expect(fetchMock).toHaveBeenCalledTimes(1);

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/projects/2",
      expect.objectContaining({
        signal: expect.any(AbortSignal),
      }),
    );

    expect(
      screen.getByRole("link", {
        name: /back to portfolio/i,
      }),
    ).toHaveAttribute("href", "/");
  });
});

describe("Application — project detail failures", () => {
  it.each([
    {
      id: "abc",
      status: 400,
      message: "Invalid project ID.",
    },
    {
      id: "999",
      status: 404,
      message: "The requested project does not exist.",
    },
  ])(
    "displays HTTP $status without a retry action",
    async ({ id, status, message }) => {
      fetchMock.mockResolvedValueOnce(jsonResponse({ message }, status));

      renderApplication(`/projects/${id}`);

      expect(
        await screen.findByRole("heading", {
          name: "Unable to load project",
        }),
      ).toBeInTheDocument();

      await waitFor(() => {
        expect(document.title).toBe(
          status === 404
            ? "Project not found | Akanksha Gupta"
            : "Invalid project ID | Akanksha Gupta",
        );
      });

      expect(
        document.head.querySelector('meta[name="robots"]'),
      ).toHaveAttribute("content", "noindex, nofollow");

      expect(screen.getByRole("alert")).toHaveTextContent(message);

      expect(
        screen.queryByRole("button", {
          name: "Try Again",
        }),
      ).not.toBeInTheDocument();

      expect(
        screen.getByRole("link", {
          name: /back to portfolio/i,
        }),
      ).toBeInTheDocument();
    },
  );

  it("recovers from a temporary detail API failure", async () => {
    const project = createReactProject({
      id: 2,
    });

    fetchMock
      .mockResolvedValueOnce(jsonResponse({ message: "Server error" }, 500))
      .mockResolvedValueOnce(jsonResponse(project));

    const { user } = renderApplication("/projects/2");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to load project. Please try again later.",
    );
    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex, nofollow",
    );

    await user.click(
      screen.getByRole("button", {
        name: "Try Again",
      }),
    );

    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: project.title,
      }),
    ).toBeInTheDocument();

    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute(
      "content",
      "index, follow",
    );
    expect(fetchMock).toHaveBeenCalledTimes(2);

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

describe("Application — navigation workflow", () => {
  it("preserves paginated project state through detail navigation and return", async () => {
    const projects = createProjectFixtures();
    const detailProject = projects[1];

    fetchMock.mockImplementation(async (input) => {
      const url = new URL(String(input), "http://localhost");

      if (url.pathname === "/api/projects/page") {
        return respondWithProjectPage(input, projects);
      }

      if (url.pathname === `/api/projects/${detailProject.id}`) {
        return jsonResponse(detailProject);
      }

      throw new Error(`Unexpected API request: ${url.pathname}`);
    });

    const { user } = renderApplication("/?pageSize=1");

    expect(
      await screen.findByRole("heading", {
        name: projects[0].title,
      }),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", {
        name: "Next",
      }),
    );

    expect(
      await screen.findByRole("heading", {
        name: detailProject.title,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();

    await user.click(
      screen.getByRole("link", {
        name: `Open Project: ${detailProject.title}`,
      }),
    );

    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: detailProject.title,
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveFocus();

    const backLink = screen.getByRole("link", {
      name: /back to portfolio/i,
    });
    expect(backLink).toHaveAttribute("href", "/?pageSize=1&page=2");

    await user.click(backLink);

    expect(
      await screen.findByRole("heading", {
        name: detailProject.title,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it("offers direct email and LinkedIn contact instead of a form", async () => {
    const projects = createProjectFixtures();

    fetchMock.mockImplementation(async (input) =>
      respondWithProjectPage(input, projects),
    );

    renderApplication();

    const contact = await screen.findByRole("region", {
      name: "Hiring a frontend engineer?",
    });

    expect(
      within(contact).getByRole("link", { name: "Email me" }),
    ).toHaveAttribute("href", "mailto:akankshaak.gupta@gmail.com");
    expect(
      within(contact).getByRole("link", { name: /Connect on LinkedIn/ }),
    ).toHaveAttribute("href", expect.stringContaining("linkedin.com/in/"));
    expect(within(contact).queryByRole("form")).not.toBeInTheDocument();
    expect(within(contact).queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("preserves portfolio filters after visiting project details", async () => {
    const projects = createProjectFixtures();

    const project = projects[1];

    fetchMock.mockImplementation(async (input) => {
      const url = new URL(String(input), "http://localhost");

      if (url.pathname === "/api/projects/page") {
        return respondWithProjectPage(input, projects);
      }

      if (url.pathname === "/api/projects/2") {
        return jsonResponse(project);
      }

      throw new Error(`Unexpected API request: ${url.pathname}`);
    });

    const { user } = renderApplication("/?page=2&pageSize=1");

    const openProject = await screen.findByRole("link", {
      name: `Open Project: ${project.title}`,
    });

    await user.click(openProject);

    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: project.title,
      }),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(document.title).toBe(`${project.title} | Akanksha Gupta`);
    });
    expect(screen.getByRole("main")).toHaveFocus();

    const backLink = screen.getByRole("link", {
      name: /back to portfolio/i,
    });

    expect(backLink).toHaveAttribute("href", "/?page=2&pageSize=1");

    await user.click(backLink);

    expect(
      await screen.findByRole("link", {
        name: `Open Project: ${project.title}`,
      }),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(document.title).toBe("Akanksha Gupta | Frontend Engineer");
    });
    expect(
      document.head.querySelector('link[rel="canonical"]'),
    ).toHaveAttribute("href", `${window.location.origin}/`);
    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute(
      "content",
      "index, follow",
    );

    expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: projects[0].title,
      }),
    ).not.toBeInTheDocument();

    expect(screen.getByText("Showing 1 of 2 projects")).toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});

describe("Application — unknown routes", () => {
  it("displays the fallback page and supports returning home", async () => {
    const projects = createProjectFixtures();

    fetchMock.mockResolvedValueOnce(
      jsonResponse(createProjectPage(projects, { pageSize: HOME_PAGE_SIZE })),
    );

    const { user } = renderApplication("/unknown-page");

    expect(
      screen.getByRole("heading", {
        name: "Page not found",
        level: 1,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText("The requested page does not exist."),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(document.title).toBe("Page not found | Akanksha Gupta");
    });

    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex, nofollow",
    );

    expect(fetchMock).not.toHaveBeenCalled();

    await user.click(
      screen.getByRole("link", {
        name: "Back to portfolio",
      }),
    );

    expect(
      await screen.findByRole("heading", {
        name: projects[0].title,
      }),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: "Page not found",
      }),
    ).not.toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

it("ignores search and technology URL parameters while their controls are hidden", async () => {
  const projects = createProjectFixtures();

  fetchMock.mockImplementation(async (input) =>
    respondWithProjectPage(input, projects),
  );

  renderApplication("/?technology=Angular&search=nothing");

  expect(
    await screen.findByText("Showing 2 of 2 projects"),
  ).toBeInTheDocument();

  expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  expect(
    screen.queryByRole("group", {
      name: "Filter projects by technology",
    }),
  ).not.toBeInTheDocument();

  const urls = fetchMock.mock.calls.map(
    ([input]) => new URL(String(input), "http://localhost"),
  );

  expect(
    urls.every(
      (url) =>
        url.searchParams.get("search") === "" &&
        url.searchParams.get("technology") === "All",
    ),
  ).toBe(true);
});
