import { useRef, useState } from "react";
import { useTheme, isThemePreference } from "../context/themeContext";

import "./Header.css";

const navigationLinks = [
  { label: "Home", href: "#home" },
  { label: "Skills", href: "#skills" },
  { label: "Work", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const { preference, setPreference } = useTheme();

  const menuButtonRef = useRef<HTMLButtonElement>(null);

  function toggleMenu() {
    setIsMenuOpen((previous) => !previous);
  }

  function closeMenu() {
    setIsMenuOpen(false);
  }

  return (
    <header
      className="site-header"
      onKeyDown={(event) => {
        if (event.key === "Escape" && isMenuOpen) {
          closeMenu();
          menuButtonRef.current?.focus();
        }
      }}
    >
      <nav className="site-nav" aria-label="Main navigation">
        <a
          href="#home"
          className="site-brand"
          onClick={closeMenu}
          aria-label="AG. — Portfolio home"
        >
          AG.
        </a>
        <div className="header-controls">
          <label className="theme-control">
            <span className="theme-label">Theme</span>

            <select
              className="theme-select"
              value={preference}
              onChange={(event) => {
                const value = event.currentTarget.value;

                if (isThemePreference(value)) {
                  setPreference(value);
                }
              }}
            >
              <option value="light">Light</option>

              <option value="dark">Dark</option>

              <option value="system">System</option>
            </select>
          </label>

          <button
            ref={menuButtonRef}
            type="button"
            className="mobile-menu-toggle"
            onClick={toggleMenu}
            aria-label={
              isMenuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={isMenuOpen}
            aria-controls="main-navigation-links"
          >
            <span aria-hidden="true">{isMenuOpen ? "✕" : "☰"}</span>
          </button>
        </div>

        <div
          id="main-navigation-links"
          className={isMenuOpen ? "nav-links is-open" : "nav-links"}
        >
          {navigationLinks.map((link) => (
            <a key={link.href} href={link.href} onClick={closeMenu}>
              {link.label}
            </a>
          ))}
        </div>
      </nav>
    </header>
  );
}
