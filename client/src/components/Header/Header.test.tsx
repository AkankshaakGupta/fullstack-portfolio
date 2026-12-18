import { describe, it, expect, beforeEach, afterEach } from "vitest";

import { act, render, screen } from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import { Header } from "./Header";

import { ThemeProvider } from "../context/ThemeProvider";
import { installMatchMediaMock } from "../../test/mocks/matchMediaMock";

beforeEach(() => {
  localStorage.removeItem("portfolio-theme");

  installMatchMediaMock(false);
});

afterEach(() => {
  localStorage.removeItem("portfolio-theme");

  delete document.documentElement.dataset.theme;
  window.history.replaceState(null, "", "/");
});

function renderHeader() {
  const user = userEvent.setup();

  return {
    user,

    ...render(
      <ThemeProvider>
        <>
          <Header />
          <main>
            <section id="home" tabIndex={-1} />
            <section id="skills" tabIndex={-1} />
            <section id="work" tabIndex={-1} />
            <section id="proof" tabIndex={-1} />
            <section id="experience" tabIndex={-1} />
            <section id="contact" tabIndex={-1} />
          </main>
        </>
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
        name: /^Case studies$/,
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
      name: /^Case studies$/,
    });

    expect(workLink).toHaveAttribute("href", "#work");

    await user.click(workLink);

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(window.location.hash).toBe("#work");
  });

  it("activates section navigation with the keyboard and closes the menu", async () => {
    const { user } = renderHeader();

    const toggle = getMenuToggle();

    toggle.focus();
    await user.keyboard("{Enter}");
    await user.tab();

    const firstLink = screen.getByRole("link", {
      name: /^Case studies$/,
    });

    expect(firstLink).toHaveFocus();

    await user.keyboard("{Enter}");

    expect(window.location.hash).toBe("#work");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(document.getElementById("work")).toHaveFocus();
  });

  it("moves focus to the selected section when keyboard navigation closes the menu", async () => {
    const { user } = renderHeader();
    const toggle = getMenuToggle();

    toggle.focus();
    await user.keyboard("{Space}");
    await user.tab();
    await user.tab();
    await user.tab();

    const experienceLink = screen.getByRole("link", { name: /^Experience$/ });
    expect(experienceLink).toHaveFocus();

    await user.keyboard("{Enter}");

    expect(window.location.hash).toBe("#experience");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(document.getElementById("experience")).toHaveFocus();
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

    it("follows system changes until a manual preference is selected", async () => {
      const media = installMatchMediaMock(false);
      const { user } = renderHeader();
      const selector = screen.getByRole("combobox", {
        name: "Theme",
      });

      act(() => {
        media.setDark(true);
      });

      expect(document.documentElement).toHaveAttribute(
        "data-theme",
        "dark",
      );
      expect(selector).toHaveValue("system");

      await user.selectOptions(selector, "light");

      act(() => {
        media.setDark(false);
        media.setDark(true);
      });

      expect(document.documentElement).toHaveAttribute(
        "data-theme",
        "light",
      );
      expect(localStorage.getItem("portfolio-theme")).toBe("light");
    });

    it("restores system-following behavior after switching back from a fixed theme", async () => {
      const media = installMatchMediaMock(false);
      const { user } = renderHeader();
      const selector = screen.getByRole("combobox", {
        name: "Theme",
      });

      await user.selectOptions(selector, "dark");

      act(() => {
        media.setDark(false);
      });

      expect(document.documentElement).toHaveAttribute(
        "data-theme",
        "dark",
      );

      await user.selectOptions(selector, "system");

      expect(document.documentElement).toHaveAttribute(
        "data-theme",
        "light",
      );
      expect(localStorage.getItem("portfolio-theme")).toBe("system");

      act(() => {
        media.setDark(true);
      });

      expect(document.documentElement).toHaveAttribute(
        "data-theme",
        "dark",
      );
    });
  });
});
