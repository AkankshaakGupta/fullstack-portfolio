import { describe, it, expect } from "vitest";

import { screen } from "@testing-library/react";

import { createElement, Fragment } from "react";

import { Link, Routes, Route } from "react-router";

import { renderWithProviders } from "../test/renderWithProviders";

import { RouteFocus } from "./RouteFocus/RouteFocus";

function RoutingFixture() {
  return createElement(
    Fragment,
    null,
    createElement(RouteFocus),
    createElement(
      Routes,
      null,
      createElement(Route, {
        path: "/",
        element: createElement(
          "main",
          {
            id: "main-content",
            tabIndex: -1,
          },
          createElement("h1", null, "Portfolio"),
          createElement(Link, { to: "/projects/2" }, "Open project"),
          createElement(Link, { to: "/?technology=React" }, "Filter React"),
        ),
      }),
      createElement(Route, {
        path: "/projects/:id",
        element: createElement(
          "main",
          {
            id: "main-content",
            tabIndex: -1,
          },
          createElement("h1", null, "Project Details"),
        ),
      }),
    ),
  );
}

describe("RouteFocus", () => {
  it("does not force focus during initial rendering", () => {
    renderWithProviders(createElement(RoutingFixture));

    expect(screen.getByRole("main")).not.toHaveFocus();
  });

  it("focuses main content after pathname navigation", async () => {
    const { user } = renderWithProviders(createElement(RoutingFixture));

    await user.click(
      screen.getByRole("link", {
        name: "Open project",
      }),
    );

    expect(
      await screen.findByRole("heading", {
        name: "Project Details",
      }),
    ).toBeInTheDocument();

    expect(screen.getByRole("main")).toHaveFocus();
  });

  it("preserves focus after search-only navigation", async () => {
    const { user } = renderWithProviders(createElement(RoutingFixture));

    await user.click(
      screen.getByRole("link", {
        name: "Filter React",
      }),
    );

    expect(
      screen.getByRole("heading", {
        name: "Portfolio",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", {
        name: "Filter React",
      }),
    ).toHaveFocus();

    expect(screen.getByRole("main")).not.toHaveFocus();
  });
});
