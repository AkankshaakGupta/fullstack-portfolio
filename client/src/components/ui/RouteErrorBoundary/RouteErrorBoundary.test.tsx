
import {
  describe,
  it,
  expect,
  vi,
} from "vitest";

import {
  screen,
} from "@testing-library/react";

import {
  Route,
  Routes,
} from "react-router";

import {
  RouteErrorBoundary,
} from "./RouteErrorBoundary";

import {
  renderWithProviders,
} from "../../../test/renderWithProviders";

function HealthyPage() {
  return <h1>Portfolio homepage</h1>;
}

function BrokenPage(): never {
  throw new Error(
    "FICTIONAL_INTERNAL_RENDER_ERROR"
  );
}


describe("RouteErrorBoundary", () => {
  it("renders healthy children normally", () => {
    renderWithProviders(
      <RouteErrorBoundary>
        <HealthyPage />
      </RouteErrorBoundary>
    );

    expect(
      screen.getByRole("heading", {
        name: "Portfolio homepage",
      })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("alert")
    ).not.toBeInTheDocument();
  });


it("displays an accessible fallback for rendering errors",
  () => {
    const onCaughtError = vi.fn();

    renderWithProviders(
      <RouteErrorBoundary>
        <BrokenPage />
      </RouteErrorBoundary>,
      {
        onCaughtError,
      }
    );

    expect(
      screen.getByRole("heading", {
        name: "Something went wrong",
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("alert")
    ).toHaveTextContent(
      "Unable to display this page."
    );

    expect(
      screen.getByRole("main")
    ).toHaveFocus();

    expect(
      screen.getByRole("button", {
        name: "Try Again",
      })
    ).toBeEnabled();

    expect(
      screen.getByRole("link", {
        name: "Back to portfolio",
      })
    ).toHaveAttribute("href", "/");

    expect(
      screen.queryByText(
        "FICTIONAL_INTERNAL_RENDER_ERROR"
      )
    ).not.toBeInTheDocument();

    expect(onCaughtError)
      .toHaveBeenCalled();
  }
);


it("recovers when retrying a temporary rendering failure",
  async () => {
    let shouldThrow = true;

    function TemporaryFailurePage() {
      if (shouldThrow) {
        throw new Error(
          "Temporary rendering failure"
        );
      }

      return <h1>Recovered page</h1>;
    }

    const { user } = renderWithProviders(
      <RouteErrorBoundary>
        <TemporaryFailurePage />
      </RouteErrorBoundary>,
      {
        onCaughtError: vi.fn(),
      }
    );

    expect(
      screen.getByRole("alert")
    ).toBeInTheDocument();

    shouldThrow = false;

    await user.click(
      screen.getByRole("button", {
        name: "Try Again",
      })
    );

    expect(
      await screen.findByRole("heading", {
        name: "Recovered page",
      })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("alert")
    ).not.toBeInTheDocument();
  }
);

it("resets the boundary when navigating to another pathname",
  async () => {
    const { user } = renderWithProviders(
      <RouteErrorBoundary>
        <Routes>
          <Route
            path="/"
            element={<HealthyPage />}
          />

          <Route
            path="/projects/2"
            element={<BrokenPage />}
          />
        </Routes>
      </RouteErrorBoundary>,
      {
        route: "/projects/2",
        onCaughtError: vi.fn(),
      }
    );

    expect(
      screen.getByRole("alert")
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("link", {
        name: "Back to portfolio",
      })
    );

    expect(
      await screen.findByRole("heading", {
        name: "Portfolio homepage",
      })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("alert")
    ).not.toBeInTheDocument();
  }
);

});
