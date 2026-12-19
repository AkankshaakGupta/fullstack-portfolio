import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Hero } from "./Hero";

const props = {
  name: "Alex Example",
  role: "Frontend Engineer",
  headline: "I build fictional interfaces.",
  summary: "A fictional developer portfolio.",
  githubUrl: "https://github.com/example",
  linkedinUrl: "https://www.linkedin.com/in/example",
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Hero", () => {
  it("provides a named region with the headline as its heading", () => {
    render(<Hero {...props} />);

    const hero = screen.getByRole("region", { name: props.headline });

    expect(
      within(hero).getByRole("heading", { level: 1, name: props.headline }),
    ).toBeInTheDocument();
    expect(hero).toHaveTextContent("Alex Example · Frontend Engineer");
    expect(hero).toHaveTextContent(props.summary);
  });

  it("links to the work section and external profiles", () => {
    render(<Hero {...props} />);

    expect(screen.getByRole("link", { name: "See my work" })).toHaveAttribute(
      "href",
      "#work",
    );

    for (const [name, href] of [
      ["GitHub", props.githubUrl],
      ["LinkedIn", props.linkedinUrl],
    ]) {
      const link = screen.getByRole("link", {
        name: `${name} (opens in a new tab)`,
      });
      expect(link).toHaveAttribute("href", href);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  it("hides optional details until they are provided", () => {
    render(<Hero {...props} />);

    expect(screen.queryByText("Looking for")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /résumé/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Copy email" }),
    ).not.toBeInTheDocument();
  });

  it("shows the photo with descriptive alt text when provided", () => {
    render(<Hero {...props} photoUrl="/images/headshot.webp" />);

    expect(
      screen.getByRole("img", { name: `Photo of ${props.name}` }),
    ).toHaveAttribute("src", "/images/headshot.webp");
  });

  it("renders no photo when none is provided", () => {
    render(<Hero {...props} />);

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("shows what the candidate is looking for and the résumé link", () => {
    render(
      <Hero {...props} lookingFor="Frontend roles" resumeUrl="/resume.pdf" />,
    );

    expect(screen.getByText("Looking for")).toBeInTheDocument();
    expect(screen.getByText("Frontend roles")).toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: "Download résumé (PDF) (opens in a new tab)",
      }),
    ).toHaveAttribute("href", "/resume.pdf");
  });

  it("copies the email address and confirms it", async () => {
    const user = userEvent.setup();
    const writeText = vi
      .spyOn(navigator.clipboard, "writeText")
      .mockResolvedValue(undefined);

    render(<Hero {...props} email="alex@example.com" />);

    await user.click(screen.getByRole("button", { name: "Copy email" }));

    expect(writeText).toHaveBeenCalledWith("alex@example.com");
    expect(
      screen.getByRole("button", { name: "Email copied" }),
    ).toBeInTheDocument();
  });
});
