import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

import { render, screen } from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import { Header } from "./Header";

import { ThemeProvider } from "../context/ThemeProvider";
import { installMatchMediaMock } from "../../test/mocks/matchMediaMock";

beforeEach(() => {
  localStorage.removeItem("portfolio-theme");
  installMatchMediaMock(false);

  const mediaQuery = {
    matches: false,
    media: "(prefers-color-scheme: dark)",
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(() => true),
  };

  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => mediaQuery),
  );
});

afterEach(() => {
  localStorage.removeItem("portfolio-theme");

  delete document.documentElement.dataset.theme;
});

function renderHeader() {
  const user = userEvent.setup();

  return {
    user,

    ...render(
      <ThemeProvider>
        <Header />
      </ThemeProvider>,
    ),
  };
}

function getMenuToggle() {
  return screen.getByRole("button", {
    name: /navigation menu/i,
  });
}

describe("Header — navigation accessibility", () => {
  it("exposes and updates the navigation disclosure state", async () => {
    const { user } = renderHeader();

    const toggle = getMenuToggle();

    expect(toggle).toHaveAccessibleName("Open navigation menu");

    expect(toggle).toHaveAttribute("aria-expanded", "false");

    const controlledId = toggle.getAttribute("aria-controls");

    expect(controlledId).toBe("main-navigation-links");

    const navigationLinks = document.getElementById(controlledId!);

    expect(navigationLinks).toBeInTheDocument();

    await user.click(toggle);

    expect(toggle).toHaveAccessibleName("Close navigation menu");

    expect(toggle).toHaveAttribute("aria-expanded", "true");

    expect(navigationLinks).toHaveClass("is-open");

    await user.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "false");

    expect(navigationLinks).not.toHaveClass("is-open");
  });

  it("closes navigation and restores toggle focus on Escape", async () => {
    const { user } = renderHeader();

    const toggle = getMenuToggle();

    toggle.focus();

    await user.keyboard("{Enter}");

    expect(toggle).toHaveAttribute("aria-expanded", "true");

    await user.tab();

    expect(
      screen.getByRole("link", {
        name: /^Home$/,
      }),
    ).toHaveFocus();

    await user.keyboard("{Escape}");

    expect(toggle).toHaveAttribute("aria-expanded", "false");

    expect(toggle).toHaveFocus();
  });

  it("closes navigation when a section link is activated", async () => {
    const { user } = renderHeader();

    const toggle = getMenuToggle();

    await user.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");

    const workLink = screen.getByRole("link", {
      name: /^Work$/,
    });

    expect(workLink).toHaveAttribute("href", "#work");

    await user.click(workLink);

    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  describe("Header — theme preference", () => {
    it("provides an accessible selector and persists theme changes", async () => {
      const { user } = renderHeader();

      const selector = screen.getByRole("combobox", { name: "Theme" });

      expect(selector).toHaveValue("system");

      expect(document.documentElement).toHaveAttribute("data-theme", "light");

      await user.selectOptions(selector, "dark");

      expect(selector).toHaveValue("dark");

      expect(document.documentElement).toHaveAttribute("data-theme", "dark");

      expect(localStorage.getItem("portfolio-theme")).toBe("dark");

      await user.selectOptions(selector, "system");

      expect(document.documentElement).toHaveAttribute("data-theme", "light");

      expect(localStorage.getItem("portfolio-theme")).toBe("system");
    });

    it("restores a previously saved theme preference", () => {
      localStorage.setItem("portfolio-theme", "dark");

      renderHeader();

      expect(
        screen.getByRole("combobox", {
          name: "Theme",
        }),
      ).toHaveValue("dark");

      expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    });
  });
});
