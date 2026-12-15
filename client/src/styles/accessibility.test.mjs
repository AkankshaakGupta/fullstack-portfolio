import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const source = (path) =>
  readFileSync(join(process.cwd(), path), "utf8");

const tokenSource = source("src/styles/tokens.css");
const rootBlock =
  tokenSource.match(/:root\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";
const darkBlock =
  tokenSource.match(
    /:root\[data-theme="dark"\]\s*\{([\s\S]*?)\n\}/,
  )?.[1] ?? "";
const globalStyles = source("src/index.css");
const headerStyles = source("src/components/Header/Header.css");
const featuredWorkStyles = source("src/components/FeaturedWork/FeaturedWork.css");
const componentStyles = [
  [globalStyles, ".skip-link", "color", "color-on-primary"],
  [
    source("src/components/Hero/Hero.module.css"),
    ".cta",
    "color",
    "color-on-primary",
  ],
  [
    source("src/components/Contact/Contact.css"),
    ".contact-button",
    "color",
    "color-on-primary",
  ],
  [
    source("src/components/Contact/Contact.css"),
    ".contact-description",
    "color",
    "color-nav-text",
  ],
  [
    source("src/components/Footer/Footer.css"),
    ".footer-bottom p",
    "color",
    "color-nav-muted",
  ],
  [
    source("src/components/FeaturedWork/FeaturedWork.css"),
    ".filter-button.active",
    "color",
    "color-on-primary",
  ],
  [
    source("src/components/FeaturedWork/FeaturedWork.css"),
    ".project-page-link",
    "color",
    "color-on-primary",
  ],
  [
    source("src/components/LearningCard/LearningCard.css"),
    ".learning-card button",
    "color",
    "color-on-primary",
  ],
  [
    source("src/components/About/About.css"),
    ".strength-card",
    "background",
    "color-surface",
  ],
  [
    source("src/components/Skills/Skills.css"),
    ".skill-group",
    "background",
    "color-surface",
  ],
  [
    source("src/components/FeaturedWork/FeaturedWork.css"),
    ".work-card",
    "background",
    "color-surface",
  ],
  [
    source("src/components/FeaturedWork/FeaturedWork.css"),
    ".filter-button",
    "background-color",
    "color-surface",
  ],
  [
    source("src/components/FeaturedWork/FeaturedWork.css"),
    ".filter-button",
    "color",
    "color-text-secondary",
  ],
  [
    source("src/components/FeaturedWork/FeaturedWork.css"),
    ".search-controls button",
    "background",
    "color-surface",
  ],
];

function parseColorTokens(css) {
  return new Map(
    [...css.matchAll(/--(color-[\w-]+):\s*([^;]+);/g)].map(
      ([, name, value]) => [name, value.trim()],
    ),
  );
}

const lightTokens = parseColorTokens(rootBlock);
const darkTokens = new Map([
  ...lightTokens,
  ...parseColorTokens(darkBlock),
]);

function resolveColor(name, tokens, seen = new Set()) {
  if (seen.has(name)) {
    throw new Error(`Circular color token reference: ${name}`);
  }

  seen.add(name);
  const value = tokens.get(name);

  if (!value) {
    throw new Error(`Missing color token: ${name}`);
  }

  const reference = value.match(/^var\(--([\w-]+)\)$/);
  return reference
    ? resolveColor(reference[1], tokens, seen)
    : value;
}

function relativeLuminance(color) {
  const channels = color
    .slice(1)
    .match(/.{2}/g)
    ?.map((channel) => Number.parseInt(channel, 16) / 255);

  if (!channels || channels.length !== 3) {
    throw new Error(`Expected a hex color, received ${color}`);
  }

  const [red, green, blue] = channels.map((channel) =>
    channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4,
  );

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrastRatio(foreground, background) {
  const foregroundLuminance = relativeLuminance(foreground);
  const backgroundLuminance = relativeLuminance(background);

  return (
    (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
    (Math.min(foregroundLuminance, backgroundLuminance) + 0.05)
  );
}

function expectTextContrast(foregroundToken, backgroundToken, tokens) {
  const foreground = resolveColor(foregroundToken, tokens);
  const background = resolveColor(backgroundToken, tokens);

  expect(
    contrastRatio(foreground, background),
    `${foregroundToken} on ${backgroundToken}`,
  ).toBeGreaterThanOrEqual(4.5);
}

describe("theme color contrast", () => {
  it.each([
    ["color-heading", "color-surface"],
    ["color-text", "color-surface"],
    ["color-text-secondary", "color-surface"],
    ["color-muted", "color-surface"],
    ["color-primary", "color-surface"],
    ["color-primary-hover", "color-primary-light"],
    ["color-error", "color-surface-muted"],
    ["color-success", "color-surface-muted"],
    ["color-warning", "color-surface-muted"],
    ["color-on-primary", "color-primary"],
    ["color-nav-text", "color-navy"],
    ["color-nav-muted", "color-navy"],
    ["color-white", "color-navy"],
    ["color-accent", "color-navy-hover"],
  ])("meets AA contrast in light theme: %s on %s", (foreground, background) => {
    expectTextContrast(foreground, background, lightTokens);
  });

  it.each([
    ["color-heading", "color-surface"],
    ["color-text", "color-surface"],
    ["color-text-secondary", "color-surface"],
    ["color-muted", "color-surface"],
    ["color-primary", "color-surface"],
    ["color-primary-hover", "color-primary-light"],
    ["color-error", "color-surface-muted"],
    ["color-success", "color-surface-muted"],
    ["color-warning", "color-surface-muted"],
    ["color-on-primary", "color-primary"],
    ["color-nav-text", "color-navy"],
    ["color-nav-muted", "color-navy"],
    ["color-white", "color-navy"],
    ["color-accent", "color-navy-hover"],
  ])("meets AA contrast in dark theme: %s on %s", (foreground, background) => {
    expectTextContrast(foreground, background, darkTokens);
  });

  it("uses theme-aware focus colors with at least 3:1 contrast", () => {
    expect(
      contrastRatio(
        resolveColor("color-focus-light", lightTokens),
        resolveColor("color-surface", lightTokens),
      ),
    ).toBeGreaterThanOrEqual(3);

    expect(
      contrastRatio(
        resolveColor("color-focus-light", darkTokens),
        resolveColor("color-surface", darkTokens),
      ),
    ).toBeGreaterThanOrEqual(3);
  });

  it.each(componentStyles)(
    "%s uses the matching theme-aware token for %s",
    (stylesheet, selector, property, token) => {
      const escapedSelector = selector.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&",
      );
      const rule = stylesheet.match(
        new RegExp(`${escapedSelector}\\s*\\{([^}]*)\\}`),
      )?.[1];

      expect(rule).toMatch(
        new RegExp(`${property}:\\s*var\\(--${token}\\)`),
      );
    },
  );
});

describe("reduced motion styles", () => {
  it("disables animations, transitions, and smooth scrolling", () => {
    expect(globalStyles).toMatch(
      /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\*\s*,\s*\*::before,\s*\*::after\s*\{[^}]*animation:\s*none !important;[^}]*transition:\s*none !important;[^}]*\}[\s\S]*?html\s*\{[^}]*scroll-behavior:\s*auto !important;/,
    );
  });
});

describe("mobile reflow and touch targets", () => {
  it("does not enforce a fixed minimum viewport width", () => {
    expect(globalStyles).not.toMatch(/min-width:\s*320px/);
  });

  it("stacks and stretches project search controls on narrow screens", () => {
    expect(featuredWorkStyles).toMatch(
      /@media \(max-width:\s*480px\)[\s\S]*?\.search-controls\s*\{[^}]*flex-direction:\s*column;[^}]*align-items:\s*stretch;[^}]*\}[\s\S]*?\.search-controls\s*>\s*\*\s*\{[^}]*width:\s*100%;/,
    );
  });

  it("keeps the mobile navigation toggle at a 44px touch target", () => {
    expect(headerStyles).toMatch(
      /\.mobile-menu-toggle\s*\{[^}]*width:\s*44px;[^}]*height:\s*44px;/,
    );
  });
});
