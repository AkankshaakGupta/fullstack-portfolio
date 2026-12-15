
import {
  describe,
  it,
  expect,
} from "vitest";

import {
  render,
  screen,
  within,
} from "@testing-library/react";

import { Hero } from "./Hero";

const props = {
  name: "Alex Example",
  role: "Frontend Engineer",
  greeting: "Welcome",
  description: "A fictional developer portfolio.",
  technologies: [
    "Angular",
    "React",
    "TypeScript",
  ],
};

describe("Hero semantic accessibility", () => {
  it("provides a named region and primary heading", () => {
    render(<Hero {...props} />);

    const hero = screen.getByRole("region", {
      name: props.name,
    });

    expect(
      within(hero).getByRole("heading", {
        level: 1,
        name: props.name,
      }),
    ).toBeInTheDocument();
  });

  it("presents technologies as a named list", () => {
    render(<Hero {...props} />);

    const list = screen.getByRole("list", {
      name: "Core technologies",
    });

    const items = within(list)
      .getAllByRole("listitem");

    expect(items).toHaveLength(3);

    expect(
      items.map((item) => item.textContent),
    ).toEqual(props.technologies);
  });

  it("provides a link to the featured work section", () => {
    render(<Hero {...props} />);

    expect(
      screen.getByRole("link", {
        name: "View My Work",
      }),
    ).toHaveAttribute("href", "#work");
  });
});
