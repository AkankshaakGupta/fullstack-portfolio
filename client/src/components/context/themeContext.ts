
import { createContext, useContext } from 'react';

export type Theme = 'light' | 'dark';

export type ThemePreference = Theme | 'system';

type ThemeContextValue = {
  theme: Theme;
  preference: ThemePreference;
  setPreference: (
    preference: ThemePreference
  ) => void;
};

export function isThemePreference(
  value: unknown
): value is ThemePreference {
  return (
    value === 'light' ||
    value === 'dark' ||
    value === 'system'
  );
}

export const ThemeContext =
  createContext<ThemeContextValue | undefined>(
    undefined
  );

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);

  if (context === undefined) {
    throw new Error(
      'useTheme must be used within a ThemeProvider'
    );
  }

  return context;
}
