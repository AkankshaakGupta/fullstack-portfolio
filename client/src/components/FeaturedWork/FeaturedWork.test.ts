
import {
  describe,
  it,
  expect,
} from "vitest";

import {
  createElement,
  Fragment,
} from "react";

import {
  screen,
} from "@testing-library/react";

import {
  useLocation,
  useNavigate,
} from "react-router";

import { FeaturedWork } from "./FeaturedWork";

import {
  renderWithProviders,
} from "../../test/renderWithProviders";

import {
  createProjectFixtures,
} from "../../test/fixtures/projects";

import {
  setupFetchMock,
} from "../../test/apiTestUtils";

import {
  respondWithProjectPage,
} from "../../test/mocks/projectPageApiMock";

const fetchMock = setupFetchMock();

function NavigationProbe() {
  const location = useLocation();
  const navigate = useNavigate();

  return createElement(
    Fragment,
    null,
    createElement(
      "output",
      { "data-testid": "current-search" },
      location.search
    ),
    createElement(
      "button",
      {
        type: "button",
        onClick: () => navigate(-1),
      },
      "History Back"
    )
  );
}


function renderFeaturedWork(route = "/") {
  const projects =
    createProjectFixtures();

  fetchMock.mockImplementation(
    async (input) =>
      respondWithProjectPage(
        input,
        projects,
      ),
  );

  const rendered = renderWithProviders(
    createElement(
      Fragment,
      null,
      // Exercise the hidden-by-default controls.
      createElement(FeaturedWork, {
        showSearch: true,
        showTechnologyFilter: true,
      }),
      createElement(NavigationProbe),
    ),
    { route },
  );

  return {
    ...rendered,
    projects,
  };
}

function getSearchParams() {
  return new URLSearchParams(
    screen.getByTestId("current-search")
      .textContent ?? ""
  );
}

function getSearchInput() {
  return screen.getByRole("searchbox", {
    name: "Search Projects",
  });
}



describe("FeaturedWork — URL initialization", () => {
  it("restores filters from search parameters", async () => {
    const { projects } = renderFeaturedWork(
      "/?technology=React&search=Configuration"
    );

    expect(
      screen.getByRole("button", {
        name: "React",
      })
    ).toHaveAttribute("aria-pressed", "true");

    expect(getSearchInput())
      .toHaveValue("Configuration");

 expect(
  await screen.findByRole("heading", {
    name: projects[1].title,
  })
).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: projects[0].title,
      })
    ).not.toBeInTheDocument();

    expect(
      screen.getByText(
        "Showing 1 of 1 matching projects"
      )
    ).toBeInTheDocument();
  });

  it("falls back to All for an unknown technology", async () => {
    renderFeaturedWork(
      "/?technology=Unknown"
    );

    expect(
      screen.getByRole("button", {
        name: /^All$/,
      })
    ).toHaveAttribute("aria-pressed", "true");

    expect(
      await screen.findByText(
        "Showing 2 of 2 projects"
      )
    ).toBeInTheDocument();
  });
});


describe("FeaturedWork — filter interactions", () => {
  it("updates technology while preserving other parameters",
    async () => {
      const { user, projects } =
        renderFeaturedWork(
          "/?search=TypeScript&source=portfolio"
        );

      await user.click(
        screen.getByRole("button", {
          name: "Angular",
        })
      );

      const params = getSearchParams();

      expect(params.get("technology"))
        .toBe("Angular");

      expect(params.get("search"))
        .toBe("TypeScript");

      expect(params.get("source"))
        .toBe("portfolio");

      expect(
        screen.getByRole("heading", {
          name: projects[0].title,
        })
      ).toBeInTheDocument();

      expect(
        screen.queryByRole("heading", {
          name: projects[1].title,
        })
      ).not.toBeInTheDocument();
    }
  );

  it("clears search without removing the technology filter",
    async () => {
      const { user } = renderFeaturedWork(
        "/?technology=React&search=Configuration"
      );

      await user.click(
        screen.getByRole("button", {
          name: "Clear project search",
        })
      );

      expect(getSearchInput()).toHaveValue("");

      expect(
        getSearchParams().has("search")
      ).toBe(false);

      expect(
        getSearchParams().get("technology")
      ).toBe("React");

      expect(
        screen.getByRole("button", {
          name: "React",
        })
      ).toHaveAttribute("aria-pressed", "true");
    }
  );

  it("resets both filters and restores search focus",
    async () => {
      const { user } = renderFeaturedWork(
        "/?technology=React&search=Configuration&source=portfolio"
      );

      await user.click(
        screen.getByRole("button", {
          name: "Reset Filters",
        })
      );

      const params = getSearchParams();

      expect(params.has("technology"))
        .toBe(false);

      expect(params.has("search"))
        .toBe(false);

      expect(params.get("source"))
        .toBe("portfolio");

      expect(getSearchInput())
        .toHaveValue("");

      expect(getSearchInput())
        .toHaveFocus();

      expect(
        await screen.findByText(
          "Showing 2 of 2 projects"
        )
      ).toBeInTheDocument();
    }
  );

  it("displays the empty state for an unmatched search",
    async () => {
      const { user } = renderFeaturedWork();

      await user.type(
        getSearchInput(),
        "nonexistent-project"
      );

      expect(
        await screen.findByText(
          "No matching projects found."
        )
      ).toBeInTheDocument();

      const resultCount = screen.getByText(
        "Showing 0 of 0 matching projects",
      );

      expect(resultCount).toHaveAttribute("role", "status");

      expect(resultCount).toHaveAttribute(
        "aria-live",
        "polite",
      );
      expect(resultCount).toHaveAttribute(
        "aria-atomic",
        "true",
      );

      expect(
        getSearchParams().get("search")
      ).toBe("nonexistent-project");
    }
  );
});


describe("FeaturedWork — navigation history", () => {
  it("replaces search history while retaining filter navigation",
    async () => {
      const { user } = renderFeaturedWork();

      await user.click(
        screen.getByRole("button", {
          name: "React",
        })
      );

      await user.type(
        getSearchInput(),
        "Vite"
      );

      expect(
        getSearchParams().get("technology")
      ).toBe("React");

      expect(
        getSearchParams().get("search")
      ).toBe("Vite");

      await user.click(
        screen.getByRole("button", {
          name: "History Back",
        })
      );

      expect(
        getSearchParams().has("technology")
      ).toBe(false);

      expect(
        getSearchParams().has("search")
      ).toBe(false);

      expect(getSearchInput())
        .toHaveValue("");

      expect(
        screen.getByText(
          "Showing 2 of 2 projects"
        )
      ).toBeInTheDocument();
    }
  );
});


describe("FeaturedWork — pagination", () => {
  it("navigates to the next page", async () => {
    const { user, projects } =
      renderFeaturedWork(
        "/?pageSize=1",
      );

    await screen.findByRole(
      "heading",
      { name: projects[0].title },
    );

    await user.click(
      screen.getByRole("button", {
        name: "Next",
      }),
    );

    expect(
      await screen.findByRole(
        "heading",
        { name: projects[1].title },
      ),
    ).toBeInTheDocument();

    expect(
      getSearchParams().get("page"),
    ).toBe("2");

    expect(
      screen.getByRole("button", {
        name: "Next",
      }),
    ).toBeDisabled();
  });

  it("resets the page when technology changes", async () => {
    const { user, projects } =
      renderFeaturedWork(
        "/?page=2&pageSize=1",
      );

    await screen.findByRole(
      "heading",
      { name: projects[1].title },
    );

    await user.click(
      screen.getByRole("button", {
        name: "Angular",
      }),
    );

    expect(
      await screen.findByRole(
        "heading",
        { name: projects[0].title },
      ),
    ).toBeInTheDocument();

    expect(
      getSearchParams().has("page"),
    ).toBe(false);
  });

  it("resets the page when page size changes", async () => {
    const { user } =
      renderFeaturedWork(
        "/?page=2&pageSize=1",
      );

    await screen.findByText(
      "Page 2 of 2",
    );

    await user.selectOptions(
      screen.getByRole("combobox", {
        name: "Projects per page",
      }),
      "4",
    );

    expect(
      await screen.findByText(
        "Page 1 of 1",
      ),
    ).toBeInTheDocument();

    expect(
      getSearchParams().has("page"),
    ).toBe(false);

    expect(
      getSearchParams().get("pageSize"),
    ).toBe("4");
  });

  it("supports recovery from an out-of-range page", async () => {
    const { user } =
      renderFeaturedWork(
        "/?page=99&pageSize=1",
      );

    expect(
      await screen.findByText(
        "No projects on this page.",
      ),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", {
        name: "Go to First Page",
      }),
    );

    expect(
      await screen.findByText(
        "Page 1 of 2",
      ),
    ).toBeInTheDocument();
  });

  it("restores search focus after resetting filters", async () => {
    const { user } =
      renderFeaturedWork(
        "/?technology=React",
      );

    await screen.findByText(
      "Showing 1 of 1 matching projects",
    );

    await user.click(
      screen.getByRole("button", {
        name: "Reset Filters",
      }),
    );

    expect(
      getSearchInput(),
    ).toHaveFocus();
  });

  it("clears search and resets an out-of-range page", async () => {
    const { user } =
      renderFeaturedWork(
        "/?search=Configuration&page=2&pageSize=1",
      );

    expect(
      await screen.findByText(
        "No projects on this page.",
      ),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", {
        name: "Clear project search",
      }),
    );

    expect(getSearchParams().has("page")).toBe(false);
    expect(getSearchParams().has("search")).toBe(false);

    expect(
      await screen.findByText("Page 1 of 2"),
    ).toBeInTheDocument();

    expect(getSearchInput()).toHaveFocus();
  });

  it("enforces the search length limit and encodes retained text", async () => {
    const { user } =
      renderFeaturedWork();

    await user.type(
      getSearchInput(),
      "C++ & React ",
    );

    expect(getSearchInput()).toHaveValue(
      "C++ & React ",
    );
    expect(getSearchParams().get("search")).toBe(
      "C++ & React ",
    );

    await user.clear(getSearchInput());
    await user.type(
      getSearchInput(),
      "r".repeat(
        110,
      ),
    );

    expect(getSearchInput()).toHaveValue("r".repeat(100));
    expect(getSearchParams().get("search")?.length).toBe(100);
  });
});
