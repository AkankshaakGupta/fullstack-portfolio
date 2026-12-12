
import {
  describe,
  it,
  expect,
} from "vitest";

import {
  screen,
} from "@testing-library/react";

import {
  Link,
  useLocation,
} from "react-router";

import {
  renderWithProviders,
} from "./renderWithProviders";

import {
  createAngularProject,
  createProjectFixtures,
} from "./fixtures/projects";

import {
  createContactRateLimitFailure,
} from "./fixtures/contact";

import {
  installFetchMock,
  jsonResponse,
} from "./mocks/fetchMock";

import {
  createDeferred,
} from "./helpers/deferred";

function LocationProbe() {
  const location = useLocation();

  return (
    <>
      <p>
        {location.pathname}
        {location.search}
      </p>

      <Link to="/contact">
        Contact
      </Link>
    </>
  );
}

describe("Reusable render utilities", () => {
  it("supports an initial route", () => {
    renderWithProviders(
      <LocationProbe />,
      {
        route: "/projects?technology=React",
      }
    );

    expect(
      screen.getByText(
        "/projects?technology=React"
      )
    ).toBeInTheDocument();
  });

  it("supports user navigation", async () => {
    const { user } = renderWithProviders(
      <LocationProbe />
    );

    await user.click(
      screen.getByRole("link", {
        name: "Contact",
      })
    );

    expect(
      await screen.findByText("/contact")
    ).toBeInTheDocument();
  });
});

describe("Test fixtures", () => {
  it("creates independent project objects", () => {
    const first = createAngularProject();
    const second = createAngularProject();

    first.title = "Modified";
    first.technologies.push("New technology");

    expect(second.title)
      .toBe("Multiple Partial Capture");

    expect(second.technologies)
      .not.toContain("New technology");
  });

  it("supports project fixture overrides", () => {
    const project = createAngularProject({
      id: 10,
      title: "Custom Project",
    });

    expect(project.id).toBe(10);

    expect(project.title)
      .toBe("Custom Project");
  });
});

describe("Fetch mock utilities", () => {
  it("returns configured project data", async () => {
    const fetchMock = installFetchMock([
      {
        method: "GET",
        path: "/api/projects",

        respond: () =>
          jsonResponse(
            createProjectFixtures()
          ),
      },
    ]);

    const response = await fetch(
      "/api/projects"
    );

    expect(response.status).toBe(200);
    expect(response.ok).toBe(true);

    expect(
      await response.json()
    ).toHaveLength(2);

    expect(fetchMock)
      .toHaveBeenCalledTimes(1);
  });

  it("returns rate-limit responses", async () => {
    installFetchMock([
      {
        method: "POST",
        path: "/api/contact",

        respond: () =>
          jsonResponse(
            createContactRateLimitFailure(),
            429,
            {
              "Retry-After": "60",
            }
          ),
      },
    ]);

    const response = await fetch(
      "/api/contact",
      {
        method: "POST",
      }
    );

    expect(response.status).toBe(429);
    expect(response.ok).toBe(false);

    expect(
      response.headers.get("Retry-After")
    ).toBe("60");

    expect(
      await response.json()
    ).toMatchObject({
      success: false,
      code: "RATE_LIMITED",
    });
  });

  it("rejects unexpected API requests", async () => {
    installFetchMock([]);

    await expect(
      fetch("/api/unknown")
    ).rejects.toThrow(
      "Unexpected mock request"
    );
  });
});

describe("Deferred promise utility", () => {
  it("supports controlled promise resolution",
    async () => {
      const deferred = createDeferred<string>();

      deferred.resolve("Completed");

      await expect(
        deferred.promise
      ).resolves.toBe("Completed");
    }
  );
});
