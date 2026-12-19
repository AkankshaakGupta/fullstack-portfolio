import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { AtAGlance } from "./AtAGlance";

describe("AtAGlance", () => {
  it("pairs each value with its label", () => {
    render(
      <AtAGlance
        metrics={[
          { value: "3.5+", label: "years" },
          { value: "760+", label: "tests" },
        ]}
      />,
    );

    expect(
      screen.getByRole("region", { name: "At a glance" }),
    ).toBeInTheDocument();
    const terms = screen.getAllByRole("term").map((term) => term.textContent);
    const values = screen
      .getAllByRole("definition")
      .map((value) => value.textContent);
    expect(terms).toEqual(["years", "tests"]);
    expect(values).toEqual(["3.5+", "760+"]);
  });

  it("renders nothing without metrics", () => {
    const { container } = render(<AtAGlance metrics={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
