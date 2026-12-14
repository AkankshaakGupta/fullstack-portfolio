
import {
  describe,
  it,
  expect,
  vi,
} from "vitest";

import {
  render,
  screen,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import { Input } from "./Input";

describe("Input", () => {
  it("associates the label with the supplied input ID", () => {
    render(
      <Input
        id="contact-email"
        label="Email address"
        type="email"
      />
    );

    const input = screen.getByRole("textbox", {
      name: "Email address",
    });
    expect(input).toHaveAttribute(
      "id",
      "contact-email"
    );

    expect(
      screen.getByLabelText("Email address")
    ).toBe(input);
  });

  it("generates unique IDs when IDs are not supplied", () => {
    render(
      <>
        <Input label="First name" />
        <Input label="Last name" />
      </>
    );

    const first = screen.getByLabelText(
      "First name"
    );

    const second = screen.getByLabelText(
      "Last name"
    );

    expect(first.id).not.toBe("");

    expect(second.id).not.toBe("");

    expect(first.id).not.toBe(second.id);
  });

  it("associates hint text with the input", () => {
    render(
      <Input
        label="Email"
        hint="Use a valid email address."
      />
    );

    const input = screen.getByRole("textbox", {
      name: "Email",
    });

    expect(
      screen.getByText(
        "Use a valid email address."
      )
    ).toBeInTheDocument();

    expect(input).toHaveAccessibleDescription(
      "Use a valid email address."
    );

    expect(input).not.toHaveAttribute(
      "aria-invalid",
      "true"
    );
  });

  it("displays and associates validation errors", () => {
    render(
      <Input
        label="Email"
        error="Enter a valid email address."
      />
    );

    const input = screen.getByRole("textbox", {
      name: "Email",
    });

    expect(input).toHaveAttribute(
      "aria-invalid",
      "true"
    );

    expect(
      screen.getByText(
        "Enter a valid email address."
      )
    ).toBeInTheDocument();

    expect(input).toHaveAccessibleDescription(
      "Enter a valid email address."
    );
  });

  it("preserves externally supplied descriptions", () => {
    render(
      <>
        <p id="external-description">
          External field information.
        </p>

        <Input
          label="Name"
          aria-describedby="external-description"
          hint="Enter your full name."
        />
      </>
    );

    const input = screen.getByRole("textbox", {
      name: "Name",
    });

    expect(input).toHaveAccessibleDescription(
      /External field information/
    );

    expect(input).toHaveAccessibleDescription(
      /Enter your full name/
    );
  });

  it("forwards native input attributes", () => {
    render(
      <Input
        label="Email"
        name="email"
        type="email"
        placeholder="alex@example.com"
        maxLength={254}
        required
        disabled
      />
    );

    const input = screen.getByLabelText("Email");

    expect(input).toHaveAttribute(
      "name",
      "email"
    );

    expect(input).toHaveAttribute(
      "type",
      "email"
    );

    expect(input).toHaveAttribute(
      "maxlength",
      "254"
    );

    expect(input).toHaveAttribute(
      "placeholder",
      "alex@example.com"
    );

    expect(input).toBeRequired();

    expect(input).toBeDisabled();
  });

  it("supports typing and change events", async () => {
    const user = userEvent.setup();

    const handleChange = vi.fn();

    render(
      <Input
        label="Name"
        onChange={handleChange}
      />
    );

    const input = screen.getByRole("textbox", {
      name: "Name",
    });

    await user.type(input, "Alex");

    expect(input).toHaveValue("Alex");

    expect(handleChange)
      .toHaveBeenCalledTimes(4);
  });
});


describe("Input — accessibility regression", () => {
  it("combines external descriptions, hints and errors", () => {
    render(
      <>
        <p id="external-info">
          Account information.
        </p>

        <Input
          id="email"
          label="Email"
          aria-describedby="external-info"
          hint="Use a valid email address."
          error="Email is required."
        />
      </>,
    );

    const input =
      screen.getByRole("textbox", {
        name: "Email",
      });

    expect(input)
      .toHaveAccessibleDescription(
        "Account information. Use a valid email address. Email is required.",
      );

    expect(input)
      .toHaveAttribute(
        "aria-invalid",
        "true",
      );
  });

  it("removes obsolete error descriptions", () => {
    const { rerender } = render(
      <Input
        id="email"
        label="Email"
        hint="Enter your email."
        error="Invalid email."
      />,
    );

    const input =
      screen.getByLabelText("Email");

    expect(input)
      .toHaveAccessibleDescription(
        "Enter your email. Invalid email.",
      );

    rerender(
      <Input
        id="email"
        label="Email"
        hint="Enter your email."
      />,
    );

    expect(input)
      .toHaveAccessibleDescription(
        "Enter your email.",
      );

    expect(input)
      .not.toHaveAttribute(
        "aria-invalid",
        "true",
      );

    expect(
      screen.queryByText("Invalid email."),
    ).not.toBeInTheDocument();
  });

  it("preserves externally supplied invalid state", () => {
    render(
      <Input
        label="Email"
        aria-invalid="true"
      />,
    );

    expect(
      screen.getByLabelText("Email"),
    ).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  it("prioritizes validation errors over aria-invalid false", () => {
    render(
      <Input
        label="Email"
        aria-invalid={false}
        error="Email is required."
      />,
    );

    expect(
      screen.getByLabelText("Email"),
    ).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  it("omits aria-describedby when no descriptions exist", () => {
    render(
      <Input label="Name" />,
    );

    expect(
      screen.getByLabelText("Name"),
    ).not.toHaveAttribute(
      "aria-describedby",
    );
  });

  it("retains its generated ID after rerendering", () => {
    const { rerender } = render(
      <Input label="Name" />,
    );

    const initialId =
      screen.getByLabelText("Name").id;

    rerender(
      <Input
        label="Name"
        error="Name is required."
      />,
    );

    expect(
      screen.getByLabelText("Name").id,
    ).toBe(initialId);

    expect(initialId)
      .not.toBe("");
  });
});
