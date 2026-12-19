import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";

import { OpenSource, type Contribution } from "./OpenSource";

const contributions: Contribution[] = [
  {
    id: "demo",
    project: "demo-project",
    summary: "Fixed a bug.",
    stack: "React",
    pullRequests: [
      { number: 7, url: "https://github.com/example/demo-project/pull/7" },
      { number: 9, url: "https://github.com/example/demo-project/pull/9" },
    ],
  },
];

describe("OpenSource", () => {
  it("links every pull request of each contribution in a new tab", () => {
    render(<OpenSource contributions={contributions} />);

    const section = screen.getByRole("region", { name: "Open Source" });
    const links = within(section).getAllByRole("link");

    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "https://github.com/example/demo-project/pull/7",
      "https://github.com/example/demo-project/pull/9",
    ]);
    expect(
      within(section).getByRole("link", {
        name: "Pull request #7 on demo-project (opens in a new tab)",
      }),
    ).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("renders nothing without contributions", () => {
    const { container } = render(<OpenSource contributions={[]} />);

    expect(container).toBeEmptyDOMElement();
  });
});
