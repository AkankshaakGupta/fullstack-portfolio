import { createElement } from "react";

import { describe, it, expect, vi } from "vitest";

import { render, renderHook, act, screen } from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import { Header } from "../components/Header/Header";
import { ThemeProvider } from "../components/context/ThemeProvider";

import { useSystemTheme } from "./useSystemTheme";

import { installMatchMediaMock } from "../test/mocks/matchMediaMock";

import { useTheme } from "../components/context/themeContext";

function renderHeader() {
  const user = userEvent.setup();

  return {
    user,
    ...render(createElement(ThemeProvider, null, createElement(Header))),
  };
}

describe("useSystemTheme", () => {
  it("updates when the system theme changes", () => {
    const media = installMatchMediaMock(false);

    const { result } = renderHook(() => useSystemTheme());

    expect(result.current).toBe("light");

    act(() => {
      media.setDark(true);
    });

    expect(result.current).toBe("dark");

    act(() => {
      media.setDark(false);
    });

    expect(result.current).toBe("light");
  });

  it("removes its media-query listener on unmount", () => {
    const media = installMatchMediaMock();

    const { unmount } = renderHook(() => useSystemTheme());

    expect(media.mediaQuery.addEventListener).toHaveBeenCalledWith(
      "change",
      expect.any(Function),
    );

    const subscription = media.mediaQuery.addEventListener.mock.calls.find(
      ([event]) => event === "change",
    );

    expect(subscription).toBeDefined();

    unmount();

    expect(media.mediaQuery.removeEventListener).toHaveBeenCalledWith(
      "change",
      subscription?.[1],
    );
  });

  it("follows system changes only in system mode", async () => {
    const media = installMatchMediaMock(false);

    const { user } = renderHeader();

    const selector = screen.getByRole("combobox", { name: "Theme" });

    act(() => {
      media.setDark(true);
    });

    expect(document.documentElement).toHaveAttribute("data-theme", "dark");

    await user.selectOptions(selector, "light");

    act(() => {
      media.setDark(false);
      media.setDark(true);
    });

    expect(document.documentElement).toHaveAttribute("data-theme", "light");

    await user.selectOptions(selector, "system");

    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  });

  it("falls back to system for an invalid saved preference", () => {
    localStorage.setItem("portfolio-theme", "invalid-theme");

    renderHeader();

    expect(
      screen.getByRole("combobox", {
        name: "Theme",
      }),
    ).toHaveValue("system");

    expect(document.documentElement).toHaveAttribute("data-theme", "light");
  });

  it("supports theme changes when storage is unavailable", async () => {
    vi.spyOn(localStorage, "getItem").mockImplementation(() => {
      throw new Error("Storage unavailable");
    });

    vi.spyOn(localStorage, "setItem").mockImplementation(() => {
      throw new Error("Storage unavailable");
    });

    const { user } = renderHeader();

    const selector = screen.getByRole("combobox", { name: "Theme" });

    expect(selector).toHaveValue("system");

    await user.selectOptions(selector, "dark");

    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  });
  it("preserves context identity when the resolved theme and preference are unchanged", () => {
    const media = installMatchMediaMock(false);

    localStorage.setItem("portfolio-theme", "light");

    const { result } = renderHook(() => useTheme(), {
      wrapper: ThemeProvider,
    });

    const initialValue = result.current;

    expect(initialValue.theme).toBe("light");
    expect(initialValue.preference).toBe("light");

    act(() => {
      media.setDark(true);
    });

    expect(result.current).toBe(initialValue);
    expect(result.current.theme).toBe("light");

    act(() => {
      result.current.setPreference("system");
    });

    expect(result.current).not.toBe(initialValue);
    expect(result.current.preference).toBe("system");
    expect(result.current.theme).toBe("dark");

    const systemValue = result.current;

    act(() => {
      media.setDark(false);
    });

    expect(result.current).not.toBe(systemValue);
    expect(result.current.theme).toBe("light");
    expect(result.current.preference).toBe("system");
  });
});
