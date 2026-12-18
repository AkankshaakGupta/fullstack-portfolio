import { useRef, useState } from "react";
import { useTheme, isThemePreference } from "../context/themeContext";

import "./Header.css";

const navigationLinks = [
  { label: "Case studies", href: "#work" },
  { label: "How I build", href: "#proof" },
  { label: "Experience", href: "#experience" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact", isCallToAction: true },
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

  function navigateToSection(href: string) {
    closeMenu();

    const target = document.getElementById(href.slice(1));

    if (target) {
      target.focus();
    } else {
      menuButtonRef.current?.focus();
    }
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
          onClick={() => navigateToSection("#home")}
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
            <a
              key={link.href}
              href={link.href}
              className={link.isCallToAction ? "nav-cta" : undefined}
              onClick={() => navigateToSection(link.href)}
            >
              {link.label}
            </a>
          ))}
        </div>
      </nav>
    </header>
  );
}
