import { useEffect, useState, useMemo } from "react";
import type { ReactNode } from "react";

import { ThemeContext, isThemePreference } from "./themeContext";

import type { ThemePreference } from "./themeContext";

import { useSystemTheme } from "../../hooks/useSystemTheme";

const STORAGE_KEY = "portfolio-theme";

type ThemeProviderProps = {
  children: ReactNode;
};

function getInitialPreference(): ThemePreference {
  try {
    const savedPreference = localStorage.getItem(STORAGE_KEY);

    if (isThemePreference(savedPreference)) {
      return savedPreference;
    }
  } catch {
    // Storage may be unavailable.
  }

  return "system";
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [preference, setPreference] =
    useState<ThemePreference>(getInitialPreference);

  const systemTheme = useSystemTheme();

  const theme = preference === "system" ? systemTheme : preference;

  const contextValue = useMemo(
    () => ({
      theme,
      preference,
      setPreference,
    }),
    [theme, preference],
  );
  // Synchronize the resolved theme with the DOM.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // Persist the visitor's selected preference.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, preference);
    } catch {
      // Theme still works without storage.
    }
  }, [preference]);

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}
