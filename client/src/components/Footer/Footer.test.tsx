import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Footer } from "./Footer";

describe("Footer", () => {
  it("links sections without a redundant Contact link", () => {
    render(<Footer name="Akanksha Gupta" role="Frontend Engineer" />);

    const nav = screen.getByRole("navigation", { name: "Footer navigation" });
    const labels = within(nav)
      .getAllByRole("link")
      .map((link) => link.textContent);

    expect(labels).toContain("Certifications");
    expect(labels).not.toContain("Contact");
  });

  it("moves focus to the top of the page from Back to top", async () => {
    const user = userEvent.setup();

    render(
      <>
        <section id="home" tabIndex={-1} aria-label="Home" />
        <Footer name="Akanksha Gupta" role="Frontend Engineer" />
      </>,
    );

    const backToTop = screen.getByRole("link", { name: "Back to top" });
    expect(backToTop).toHaveAttribute("href", "#home");

    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});

    await user.click(backToTop);

    expect(scrollTo).toHaveBeenCalledWith({ top: 0 });
    expect(screen.getByRole("region", { name: "Home" })).toHaveFocus();

    scrollTo.mockRestore();
  });
});
