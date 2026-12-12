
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

import { Textarea } from "./Textarea";

describe("Textarea", () => {
  it("renders an accessible multiline input", () => {
    render(
      <Textarea
        id="contact-message"
        label="Message"
      />
    );

    const textarea = screen.getByRole(
      "textbox",
      {
        name: "Message",
      }
    );

    expect(textarea.tagName).toBe("TEXTAREA");

    expect(textarea).toHaveAttribute(
      "id",
      "contact-message"
    );

    expect(
      screen.getByLabelText("Message")
    ).toBe(textarea);
  });

  it("displays and associates hint text", () => {
    render(
      <Textarea
        label="Message"
        hint="Enter at least 10 characters."
      />
    );

    const textarea = screen.getByLabelText(
      "Message"
    );

    expect(textarea).toHaveAccessibleDescription(
      "Enter at least 10 characters."
    );
  });

  it("displays accessible validation errors", () => {
    render(
      <Textarea
        label="Message"
        error="Message is required."
      />
    );

    const textarea = screen.getByLabelText(
      "Message"
    );

    expect(textarea).toHaveAttribute(
      "aria-invalid",
      "true"
    );

    expect(
      screen.getByText("Message is required.")
    ).toBeInTheDocument();

    expect(textarea).toHaveAccessibleDescription(
      "Message is required."
    );
  });

  it("forwards native textarea attributes", () => {
    render(
      <Textarea
        label="Message"
        name="message"
        rows={5}
        minLength={10}
        maxLength={1000}
        required
      />
    );

    const textarea = screen.getByLabelText(
      "Message *"
    );

    expect(textarea).toHaveAttribute(
      "name",
      "message"
    );

    expect(textarea).toHaveAttribute(
      "rows",
      "5"
    );

    expect(textarea).toHaveAttribute(
      "minlength",
      "10"
    );

    expect(textarea).toHaveAttribute(
      "maxlength",
      "1000"
    );

    expect(textarea).toBeRequired();
  });

  it("supports multiline typing and change events", async () => {
    const user = userEvent.setup();

    const handleChange = vi.fn();

    render(
      <Textarea
        label="Message"
        onChange={handleChange}
      />
    );

    const textarea = screen.getByLabelText(
      "Message"
    );

    await user.type(
      textarea,
      "First line{Enter}Second line"
    );

    expect(textarea).toHaveValue(
      "First line\nSecond line"
    );

    expect(handleChange).toHaveBeenCalled();
  });

  it("prevents typing when disabled", async () => {
    const user = userEvent.setup();

    const handleChange = vi.fn();

    render(
      <Textarea
        label="Message"
        disabled
        onChange={handleChange}
      />
    );

    const textarea = screen.getByLabelText(
      "Message"
    );

    expect(textarea).toBeDisabled();

    await user.type(textarea, "Sample message");

    expect(textarea).toHaveValue("");

    expect(handleChange)
      .not.toHaveBeenCalled();
  });

  it("combines external descriptions, hints and errors", () => {
  const { rerender } = render(
    <>
      <p id="message-count">
        2/1000 characters
      </p>

      <Textarea
        id="message"
        label="Message"
        aria-describedby="message-count"
        hint="Enter at least 10 characters."
        error="Message is too short."
      />
    </>
  );

  const textarea = screen.getByRole("textbox", {
    name: "Message",
  });

  expect(textarea).toHaveAccessibleDescription(
    "2/1000 characters Enter at least 10 characters. Message is too short."
  );

  expect(textarea).toHaveAttribute(
    "aria-invalid",
    "true"
  );

  rerender(
    <>
      <p id="message-count">
        12/1000 characters
      </p>

      <Textarea
        id="message"
        label="Message"
        aria-describedby="message-count"
        hint="Enter at least 10 characters."
      />
    </>
  );

  expect(textarea).toHaveAccessibleDescription(
    "12/1000 characters Enter at least 10 characters."
  );

  expect(textarea).not.toHaveAttribute(
    "aria-invalid",
    "true"
  );
});
});
