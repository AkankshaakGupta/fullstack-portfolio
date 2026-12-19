// Applies the saved or system theme before first paint (an external file, so the CSP allows it).
(function () {
  const STORAGE_KEY = "portfolio-theme";

  let preference = "system";

  try {
    const savedPreference = localStorage.getItem(STORAGE_KEY);

    if (
      savedPreference === "light" ||
      savedPreference === "dark" ||
      savedPreference === "system"
    ) {
      preference = savedPreference;
    }
  } catch {
    // Storage may be unavailable.
  }

  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
    .matches
    ? "dark"
    : "light";

  const theme = preference === "system" ? systemTheme : preference;

  document.documentElement.dataset.theme = theme;
})();
