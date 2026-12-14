import {
  describe,
  it,
  expect,
} from "vitest";

import {
  render,
  screen,
} from "@testing-library/react";

import { FieldLayout } from "./FieldLayout";

describe("FieldLayout", () => {
  it("renders label, control, hint, and error content", () => {
    render(
      <FieldLayout
        label={<label htmlFor="email">Email</label>}
        hint={<p id="email-hint">Use a work email.</p>}
        error={<p id="email-error">Email is required.</p>}
        className="field-layout"
        data-testid="field-layout"
      >
        <input id="email" aria-describedby="email-hint email-error" />
      </FieldLayout>,
    );

    const layout = screen.getByTestId("field-layout");

    expect(layout).toHaveClass("field-layout");
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByText("Use a work email.")).toBeInTheDocument();
    expect(screen.getByText("Email is required.")).toBeInTheDocument();
  });

  it("renders without optional hint and error content", () => {
    render(
      <FieldLayout
        label={<label htmlFor="name">Name</label>}
        data-testid="field-layout"
      >
        <input id="name" />
      </FieldLayout>,
    );

    expect(screen.getByTestId("field-layout")).toContainElement(
      screen.getByLabelText("Name"),
    );
  });

  it("forwards native div attributes", () => {
    render(
      <FieldLayout
        label={<span>Name</span>}
        id="name-layout"
        role="group"
        aria-label="Name field"
      >
        <input aria-label="Name" />
      </FieldLayout>,
    );

    expect(
      screen.getByRole("group", { name: "Name field" }),
    ).toHaveAttribute("id", "name-layout");
  });
});
