import { describe, it, expect, vi, beforeEach } from "vitest";

import { render, screen, act, fireEvent } from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import { ContactForm } from "./ContactForm";

import { submitContact } from "../../services/contactApi";

import { createDeferred } from "../../test/helpers/deferred";

import type {
  ContactFormValues,
  ContactSubmissionResponse,
} from "../../types/contact";

// Mock only the API module

vi.mock("../../services/contactApi", () => ({
  submitContact: vi.fn(),
}));

const mockSubmitContact = vi.mocked(submitContact);

// Reusable fictional test data

const validValues: ContactFormValues = {
  name: "Alex Example",
  email: "alex@example.com",
  message: "This is a sample enquiry.",
};

const successResponse = {
  success: true,
  message: "Your enquiry has been received.",
  submissionId: "test-submission-001",
} as const;

// Accessible element queries

function getFields() {
  return {
    name: screen.getByRole("textbox", {
      name: "Full name",
    }),

    email: screen.getByRole("textbox", {
      name: "Email address",
    }),

    message: screen.getByRole("textbox", {
      name: "Message",
    }),
  };
}

function getSubmitButton() {
  return screen.getByRole("button", {
    name: "Send Message",
  });
}

function getResetButton() {
  return screen.getByRole("button", {
    name: "Reset",
  });
}

// Reusable user interaction helper

async function fillForm(
  user: ReturnType<typeof userEvent.setup>,
  overrides: Partial<ContactFormValues> = {},
) {
  const values = {
    ...validValues,
    ...overrides,
  };

  const fields = getFields();

  await user.type(fields.name, values.name);
  await user.type(fields.email, values.email);
  await user.type(fields.message, values.message);
}

beforeEach(() => {
  mockSubmitContact.mockReset();
});

describe("ContactForm — client validation", () => {
  it("exposes the form, field requirements, hints, and character count accessibly", () => {
    render(<ContactForm />);

    const form = getSubmitButton().closest("form");
    const fields = getFields();

    expect(form).toHaveAccessibleName("Send a Message");
    expect(fields.name).toBeRequired();
    expect(fields.email).toBeRequired();
    expect(fields.message).toBeRequired();
    expect(fields.name).toHaveAttribute("maxlength", "100");
    expect(fields.email).toHaveAttribute("maxlength", "254");
    expect(fields.message).toHaveAttribute("maxlength", "1000");
    expect(fields.message).toHaveAttribute(
      "minlength",
      "10",
    );
    expect(fields.message).toHaveAccessibleDescription(
      /Enter between 10 and 1,000 characters/,
    );
    expect(fields.message).toHaveAccessibleDescription(
      /0\/1000 characters/,
    );
  });

  it("shows field validation after blur and removes it after correction", async () => {
    const user = userEvent.setup();

    render(<ContactForm />);

    await user.click(getFields().email);
    await user.tab();

    expect(
      screen.getByText("Email is required."),
    ).toBeInTheDocument();
    expect(getFields().email).toHaveAttribute(
      "aria-invalid",
      "true",
    );

    await user.type(getFields().email, "alex@example.com");

    expect(
      screen.queryByText("Email is required."),
    ).not.toBeInTheDocument();
    expect(getFields().email).not.toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  it("renders empty fields and an enabled submit button", () => {
    render(<ContactForm />);

    const fields = getFields();

    expect(fields.name).toHaveValue("");
    expect(fields.email).toHaveValue("");
    expect(fields.message).toHaveValue("");

    expect(getSubmitButton()).toBeEnabled();

    expect(mockSubmitContact).not.toHaveBeenCalled();
  });

  it("rejects an empty form without calling the API", async () => {
    const user = userEvent.setup();

    render(<ContactForm />);

    await user.click(getSubmitButton());

    expect(screen.getByText("Name is required.")).toBeInTheDocument();

    expect(screen.getByText("Email is required.")).toBeInTheDocument();

    expect(screen.getByText("Message is required.")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveAttribute(
      "aria-live",
      "assertive",
    );
    expect(screen.getByRole("alert")).toHaveAttribute("aria-atomic", "true");

    expect(getFields().name).toHaveFocus();
    expect(getFields().name).toHaveAccessibleDescription("Name is required.");
    expect(getFields().email).toHaveAccessibleDescription("Email is required.");
    expect(getFields().message).toHaveAccessibleDescription(
      /Message is required\./,
    );

    expect(mockSubmitContact).not.toHaveBeenCalled();
  });

  it("rejects an invalid email", async () => {
    const user = userEvent.setup();

    render(<ContactForm />);

    await fillForm(user, {
      email: "invalid-email",
    });

    await user.click(getSubmitButton());

    expect(
      screen.getByText("Enter a valid email address."),
    ).toBeInTheDocument();

    expect(getFields().email).toHaveAttribute("aria-invalid", "true");

    expect(mockSubmitContact).not.toHaveBeenCalled();
  });

  it("rejects a message below the minimum length", async () => {
    const user = userEvent.setup();

    render(<ContactForm />);

    await fillForm(user, {
      message: "Hi",
    });

    await user.click(getSubmitButton());

    expect(
      screen.getByText("Message must contain at least 10 characters."),
    ).toBeInTheDocument();

    expect(mockSubmitContact).not.toHaveBeenCalled();
  });

  it("updates the message character count", async () => {
    const user = userEvent.setup();

    render(<ContactForm />);

    await user.type(getFields().message, "Hello");

    expect(screen.getByText(/5\s*\/\s*1000 characters/i)).toBeInTheDocument();
  });

  it("clears values and validation feedback on reset", async () => {
    const user = userEvent.setup();

    render(<ContactForm />);

    await fillForm(user, {
      email: "invalid-email",
    });

    await user.click(getSubmitButton());

    expect(
      screen.getByText("Enter a valid email address."),
    ).toBeInTheDocument();

    await user.click(getResetButton());

    const fields = getFields();

    expect(fields.name).toHaveValue("");
    expect(fields.email).toHaveValue("");
    expect(fields.message).toHaveValue("");

    expect(
      screen.queryByText("Enter a valid email address."),
    ).not.toBeInTheDocument();

    expect(mockSubmitContact).not.toHaveBeenCalled();
  });
});

describe("ContactForm — successful submission", () => {
  it("submits normalized values and displays success feedback", async () => {
    const user = userEvent.setup();

    mockSubmitContact.mockResolvedValueOnce(successResponse);

    render(<ContactForm />);

    await fillForm(user, {
      name: "  Alex Example  ",
      message: "  This is a sample enquiry.  ",
    });

    await user.click(getSubmitButton());

    expect(mockSubmitContact).toHaveBeenCalledTimes(1);

    expect(mockSubmitContact).toHaveBeenCalledWith(
      validValues,
      expect.any(AbortSignal),
      expect.any(String),
    );

    expect(
      await screen.findByText(successResponse.message),
    ).toBeInTheDocument();

    expect(document.getElementById("contact-success")).toHaveFocus();

    expect(screen.getByText(/test-submission-001/)).toBeInTheDocument();

    const fields = getFields();

    expect(fields.name).toHaveValue("");
    expect(fields.email).toHaveValue("");
    expect(fields.message).toHaveValue("");

    expect(getSubmitButton()).toBeEnabled();
  });

  it("announces success and reset restores the idle form", async () => {
    const user = userEvent.setup();

    mockSubmitContact.mockResolvedValueOnce(successResponse);

    render(<ContactForm />);

    await fillForm(user);
    await user.click(getSubmitButton());

    const success = await screen.findByText(
      successResponse.message,
    );

    expect(success.closest('[role="status"]')).not.toBeNull();
    expect(document.getElementById("contact-success")).toHaveFocus();

    await user.click(getResetButton());

    expect(
      screen.queryByText(successResponse.message),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(/Reference ID:/),
    ).not.toBeInTheDocument();
    expect(getFields().name).toHaveValue("");
    expect(getSubmitButton()).toBeEnabled();
  });
});

describe("ContactForm — pending submission", () => {
  it("disables controls and prevents overlapping submissions", async () => {
    const user = userEvent.setup();

    const pending = createDeferred<ContactSubmissionResponse>();

    mockSubmitContact.mockReturnValueOnce(pending.promise);

    render(<ContactForm />);

    await fillForm(user);

    await user.click(getSubmitButton());

    const sendingButton = screen.getByRole("button", {
      name: "Sending...",
    });

    const fields = getFields();

    expect(sendingButton).toBeDisabled();

    expect(getResetButton()).toBeDisabled();

    expect(fields.name).toBeDisabled();
    expect(fields.email).toBeDisabled();
    expect(fields.message).toBeDisabled();

    // Attempt another click

    await user.click(sendingButton);

    // Also test the submission handler directly

    const form = sendingButton.closest("form");

    if (!form) {
      throw new Error("Contact form not found.");
    }

    fireEvent.submit(form);

    expect(mockSubmitContact).toHaveBeenCalledTimes(1);

    // Complete the pending request

    await act(async () => {
      pending.resolve(successResponse);
    });

    expect(
      await screen.findByText(successResponse.message),
    ).toBeInTheDocument();

    expect(getSubmitButton()).toBeEnabled();
    expect(getResetButton()).toBeEnabled();

    expect(getFields().name).toBeEnabled();
  });
});

describe("ContactForm — error recovery", () => {
  it("focuses the first server-rejected field and preserves independent errors", async () => {
    const user = userEvent.setup();

    mockSubmitContact.mockResolvedValueOnce({
      success: false,
      code: "VALIDATION_ERROR",
      message: "Please correct the highlighted fields.",
      errors: {
        name: "Name rejected by the server.",
        email: "Email rejected by the server.",
      },
    });

    render(<ContactForm />);

    await fillForm(user);
    await user.click(getSubmitButton());

    expect(
      await screen.findByText("Name rejected by the server."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Email rejected by the server."),
    ).toBeInTheDocument();
    expect(getFields().name).toHaveFocus();
    expect(getFields().name).toHaveAccessibleDescription(
      /Name rejected by the server/,
    );
    expect(getFields().email).toHaveAccessibleDescription(
      /Email rejected by the server/,
    );

    await user.clear(getFields().name);
    await user.type(getFields().name, "Updated Name");

    expect(
      screen.queryByText("Name rejected by the server."),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText("Email rejected by the server."),
    ).toBeInTheDocument();
  });

  it("displays server validation errors and preserves values", async () => {
    const user = userEvent.setup();

    mockSubmitContact.mockResolvedValueOnce({
      success: false,
      code: "VALIDATION_ERROR",
      message: "Please correct the highlighted fields.",

      errors: {
        email: "Email rejected by the server.",
      },
    });

    render(<ContactForm />);

    await fillForm(user);

    await user.click(getSubmitButton());

    expect(
      await screen.findByText("Email rejected by the server."),
    ).toBeInTheDocument();

    const fields = getFields();

    expect(fields.name).toHaveValue(validValues.name);

    expect(fields.email).toHaveValue(validValues.email);

    expect(fields.message).toHaveValue(validValues.message);

    expect(fields.email).toHaveAccessibleDescription(
      /Email rejected by the server/,
    );

    expect(fields.email).toHaveFocus();

    expect(getSubmitButton()).toBeEnabled();

    // Correct the rejected field

    await user.clear(fields.email);

    await user.type(fields.email, "updated@example.com");

    expect(
      screen.queryByText("Email rejected by the server."),
    ).not.toBeInTheDocument();
  });

  it("preserves values after a server error and allows retry", async () => {
    const user = userEvent.setup();

    mockSubmitContact
      .mockResolvedValueOnce({
        success: false,
        code: "SERVER_ERROR",
        message: "Unable to submit your enquiry.",
      })
      .mockResolvedValueOnce(successResponse);

    render(<ContactForm />);

    await fillForm(user);

    await user.click(getSubmitButton());

    expect(
      await screen.findByText("Unable to submit your enquiry."),
    ).toBeInTheDocument();

    const fields = getFields();

    expect(fields.name).toHaveValue(validValues.name);

    expect(fields.email).toHaveValue(validValues.email);

    expect(fields.message).toHaveValue(validValues.message);

    expect(getSubmitButton()).toBeEnabled();

    // Retry the failed submission

    await user.click(getSubmitButton());

    expect(
      await screen.findByText(successResponse.message),
    ).toBeInTheDocument();

    expect(mockSubmitContact).toHaveBeenCalledTimes(2);
    expect(mockSubmitContact.mock.calls[0]?.[2]).toBe(
      mockSubmitContact.mock.calls[1]?.[2],
    );

    expect(getFields().name).toHaveValue("");
  });

  it("rotates the idempotency key when values change after a failure", async () => {
    const user = userEvent.setup();

    mockSubmitContact
      .mockResolvedValueOnce({
        success: false,
        code: "SERVER_ERROR",
        message: "Unable to submit your enquiry.",
      })
      .mockResolvedValueOnce(successResponse);

    render(<ContactForm />);

    await fillForm(user);
    await user.click(getSubmitButton());
    await screen.findByText("Unable to submit your enquiry.");

    await user.clear(getFields().name);
    await user.type(getFields().name, "Updated Name");
    await user.click(getSubmitButton());
    await screen.findByText(successResponse.message);

    expect(mockSubmitContact.mock.calls[0]?.[2]).not.toBe(
      mockSubmitContact.mock.calls[1]?.[2],
    );
  });

  it("recovers from a rejected network request", async () => {
    const user = userEvent.setup();

    mockSubmitContact.mockRejectedValueOnce(new Error("Network failure"));

    render(<ContactForm />);

    await fillForm(user);

    await user.click(getSubmitButton());

    expect(
      await screen.findByText(
        "Unable to confirm your submission. Please try again later.",
      ),
    ).toBeInTheDocument();

    const fields = getFields();

    expect(fields.name).toHaveValue(validValues.name);

    expect(fields.email).toHaveValue(validValues.email);

    expect(fields.message).toHaveValue(validValues.message);

    expect(getSubmitButton()).toBeEnabled();

    expect(getResetButton()).toBeEnabled();
  });

  it("handles rate limiting without losing form values", async () => {
    const user = userEvent.setup();

    const message = "Too many contact requests. Please try again later.";

    mockSubmitContact.mockResolvedValueOnce({
      success: false,
      code: "RATE_LIMITED",
      message,
    });

    render(<ContactForm />);

    await fillForm(user);

    await user.click(getSubmitButton());

    expect(await screen.findByText(message)).toBeInTheDocument();

    expect(screen.getByRole("alert")).toHaveTextContent(message);

    const fields = getFields();

    expect(fields.name).toHaveValue(validValues.name);

    expect(fields.email).toHaveValue(validValues.email);

    expect(fields.message).toHaveValue(validValues.message);

    expect(getSubmitButton()).toBeEnabled();

    expect(getResetButton()).toBeEnabled();

    expect(getSubmitButton()).toHaveFocus();

    expect(mockSubmitContact).toHaveBeenCalledTimes(1);
  });
});

describe("ContactForm — request cancellation", () => {
  it("announces pending status and supports Enter-key submission", async () => {
    const user = userEvent.setup();
    const pending = createDeferred<ContactSubmissionResponse>();

    mockSubmitContact.mockReturnValueOnce(pending.promise);

    render(<ContactForm />);

    await fillForm(user);
    getFields().email.focus();
    await user.keyboard("{Enter}");

    expect(mockSubmitContact).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole("status"),
    ).toHaveTextContent("Submitting your enquiry...");
    expect(screen.getByRole("status")).toHaveAttribute(
      "aria-live",
      "polite",
    );
    expect(screen.getByRole("status")).toHaveAttribute("aria-atomic", "true");

    await act(async () => {
      pending.resolve(successResponse);
    });

    expect(
      await screen.findByText(successResponse.message),
    ).toBeInTheDocument();
  });

  it("aborts the request after the configured timeout", async () => {
    const user = userEvent.setup();

    mockSubmitContact.mockImplementationOnce(
      (_values, signal) =>
        new Promise<ContactSubmissionResponse>((_resolve, reject) => {
          signal?.addEventListener(
            "abort",
            () => reject(new Error("Aborted")),
            { once: true },
          );
        }),
    );

    render(<ContactForm />);

    // Complete typing using real timers

    await fillForm(user);

    const form = getSubmitButton().closest("form");

    if (!form) {
      throw new Error("Contact form not found.");
    }

    vi.useFakeTimers();

    try {
      // Start submission under fake timers

      fireEvent.submit(form);

      expect(mockSubmitContact).toHaveBeenCalledTimes(1);

      const signal = mockSubmitContact.mock.calls[0]?.[1];

      expect(signal?.aborted).toBe(false);

      // The request must remain active just
      // before the configured timeout.

      await act(async () => {
        await vi.advanceTimersByTimeAsync(14999);
      });

      expect(signal?.aborted).toBe(false);

      // Reach the 15-second timeout.

      await act(async () => {
        await vi.advanceTimersByTimeAsync(1);
      });

      expect(signal?.aborted).toBe(true);

      expect(
        screen.getByText(
          "The request timed out. Your submission could not be confirmed.",
        ),
      ).toBeInTheDocument();

      expect(getSubmitButton()).toBeEnabled();

      expect(getFields().name).toHaveValue(validValues.name);
    } finally {
      vi.useRealTimers();
    }
  });

  it("aborts an active request when the component unmounts", async () => {
    const user = userEvent.setup();

    mockSubmitContact.mockImplementationOnce(
      (_values, signal) =>
        new Promise<ContactSubmissionResponse>((_resolve, reject) => {
          signal?.addEventListener(
            "abort",
            () => reject(new Error("Aborted")),
            { once: true },
          );
        }),
    );

    const { unmount } = render(<ContactForm />);

    await fillForm(user);

    await user.click(getSubmitButton());

    expect(mockSubmitContact).toHaveBeenCalledTimes(1);

    const signal = mockSubmitContact.mock.calls[0]?.[1];

    expect(signal?.aborted).toBe(false);

    await act(async () => {
      unmount();
    });

    expect(signal?.aborted).toBe(true);
  });
});
