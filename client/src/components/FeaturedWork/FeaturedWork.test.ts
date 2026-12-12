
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
  const projects = createProjectFixtures();

  const rendered = renderWithProviders(
    createElement(
      Fragment,
      null,
      createElement(FeaturedWork, { projects }),
      createElement(NavigationProbe)
    ),
    { route }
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
  it("restores filters from search parameters", () => {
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
      screen.getByRole("heading", {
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
        "Showing 1 of 2 projects"
      )
    ).toBeInTheDocument();
  });

  it("falls back to All for an unknown technology", () => {
    renderFeaturedWork(
      "/?technology=Unknown"
    );

    expect(
      screen.getByRole("button", {
        name: /^All$/,
      })
    ).toHaveAttribute("aria-pressed", "true");

    expect(
      screen.getByText(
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
        screen.getByText(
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
        screen.getByText(
          "No matching projects found."
        )
      ).toBeInTheDocument();

      expect(
        screen.getByText(
          "Showing 0 of 2 projects"
        )
      ).toBeInTheDocument();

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
