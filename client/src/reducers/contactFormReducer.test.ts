
import {
  describe,
  it,
  expect,
} from "vitest";

import {
  contactFormReducer,
  initialContactFormState,
} from "./contactFormReducer";

import type {
  ContactFormState,
  ContactFormAction,
} from "./contactFormReducer";

// Create a fresh state for each test

function createState(
  overrides: Partial<ContactFormState> = {}
): ContactFormState {
  return {
    ...initialContactFormState,

    values: {
      name: "Alex Example",
      email: "alex@example.com",
      message: "This is a sample enquiry.",
    },

    touched: {},

    submitAttempts: 0,

    submission: {
      status: "idle",
    },

    ...overrides,
  };
}


describe("Field interactions", () => {
  it.each([
    {
      field: "name",
      value: "Sam Example",
    },
    {
      field: "email",
      value: "sam@example.com",
    },
    {
      field: "message",
      value: "An updated sample message.",
    },
  ] as const)(
    "updates $field without mutating the state",
    ({ field, value }) => {
      // Arrange

      const state = createState();

      const originalValues = {
        ...state.values,
      };

      // Act

      const result = contactFormReducer(state, {
        type: "FIELD_CHANGED",
        field,
        value,
      });

      // Assert

      expect(result.values).toEqual({
        ...originalValues,
        [field]: value,
      });

      expect(state.values).toEqual(
        originalValues
      );

      expect(result).not.toBe(state);

      expect(result.values).not.toBe(
        state.values
      );
    }
  );

  it("marks a field as touched while preserving other touched fields", () => {
    const state = createState({
      touched: {
        name: true,
      },
    });

    const result = contactFormReducer(state, {
      type: "FIELD_TOUCHED",
      field: "email",
    });

    expect(result.touched).toEqual({
      name: true,
      email: true,
    });

    expect(state.touched).toEqual({
      name: true,
    });
  });
});


describe("Submission attempts and guards", () => {
  it("increments submission attempts", () => {
    const state = createState({
      submitAttempts: 2,
    });

    const result = contactFormReducer(state, {
      type: "SUBMIT_ATTEMPTED",
    });

    expect(result.submitAttempts).toBe(3);

    expect(state.submitAttempts).toBe(2);

    expect(result.values).toEqual(
      state.values
    );
  });

  it("clears previous submission feedback on a new attempt", () => {
    const state = createState({
      submitAttempts: 1,

      submission: {
        status: "error",
        message: "Previous submission failed.",
        errors: {},
      },
    });

    const result = contactFormReducer(state, {
      type: "SUBMIT_ATTEMPTED",
    });

    expect(result.submitAttempts).toBe(2);

    expect(result.submission).toEqual({
      status: "idle",
    });
  });

  it("enters the submitting state", () => {
    const state = createState();

    const result = contactFormReducer(state, {
      type: "SUBMISSION_STARTED",
    });

    expect(result.submission).toEqual({
      status: "submitting",
    });

    expect(result.values).toEqual(
      state.values
    );
  });

  const guardedActions: ContactFormAction[] = [
    {
      type: "FIELD_CHANGED",
      field: "name",
      value: "Sam Example",
    },
    {
      type: "SUBMIT_ATTEMPTED",
    },
    {
      type: "SUBMISSION_STARTED",
    },
    {
      type: "RESET_FORM",
    },
  ];

  it.each(guardedActions)(
    "ignores $type while submitting",
    (action) => {
      const state = createState({
        submitAttempts: 1,

        submission: {
          status: "submitting",
        },
      });

      const result = contactFormReducer(
        state,
        action
      );

      expect(result).toEqual(state);
    }
  );
});

describe("Submission results", () => {
  it("clears form state after successful submission", () => {
    const state = createState({
      touched: {
        name: true,
        email: true,
        message: true,
      },

      submitAttempts: 2,

      submission: {
        status: "submitting",
      },
    });

    const result = contactFormReducer(state, {
      type: "SUBMISSION_FINISHED",

      response: {
        success: true,
        message: "Your enquiry has been received.",
        submissionId: "test-submission-001",
      },
    });

    expect(result.values).toEqual({
      name: "",
      email: "",
      message: "",
    });

    expect(result.touched).toEqual({});

    expect(result.submitAttempts).toBe(0);

    expect(result.submission).toEqual({
      status: "success",
      message: "Your enquiry has been received.",
      submissionId: "test-submission-001",
    });
  });

  it("preserves values and stores server validation errors", () => {
    const state = createState({
      submission: {
        status: "submitting",
      },
    });

    const result = contactFormReducer(state, {
      type: "SUBMISSION_FINISHED",

      response: {
        success: false,
        code: "VALIDATION_ERROR",
        message: "Please correct the highlighted fields.",

        errors: {
          email: "Enter a valid email address.",
        },
      },
    });

    expect(result.values).toEqual(
      state.values
    );

    expect(result.submission).toEqual({
      status: "error",
      message: "Please correct the highlighted fields.",

      errors: {
        email: "Enter a valid email address.",
      },
    });
  });

  it("handles server errors without clearing form values", () => {
    const state = createState({
      submission: {
        status: "submitting",
      },
    });

    const result = contactFormReducer(state, {
      type: "SUBMISSION_FINISHED",

      response: {
        success: false,
        code: "SERVER_ERROR",
        message: "Unable to submit your enquiry.",
      },
    });

    expect(result.values).toEqual(
      state.values
    );

    expect(result.submission).toEqual({
      status: "error",
      message: "Unable to submit your enquiry.",
      errors: {},
    });
  });

  it("handles an unexpected request failure", () => {
    const state = createState({
      submitAttempts: 1,

      submission: {
        status: "submitting",
      },
    });

    const result = contactFormReducer(state, {
      type: "SUBMISSION_FAILED",

      message: "The request timed out.",
    });

    expect(result.values).toEqual(
      state.values
    );

    expect(result.submitAttempts).toBe(1);

    expect(result.submission).toEqual({
      status: "error",
      message: "The request timed out.",
      errors: {},
    });
  });

  const unexpectedActions: ContactFormAction[] = [
    {
      type: "SUBMISSION_FINISHED",

      response: {
        success: true,
        message: "Submission accepted.",
        submissionId: "unexpected-result",
      },
    },
    {
      type: "SUBMISSION_FAILED",
      message: "Unexpected failure.",
    },
  ];

  it.each(unexpectedActions)(
    "ignores $type when no submission is pending",
    (action) => {
      const state = createState();

      const result = contactFormReducer(
        state,
        action
      );

      expect(result).toEqual(state);
    }
  );


it("preserves form values after rate limiting", () => {
  const state = createState({
    submission: {
      status: "submitting",
    },
  });

  const message =
    "Too many contact requests. Please try again later.";

  const result = contactFormReducer(state, {
    type: "SUBMISSION_FINISHED",

    response: {
      success: false,
      code: "RATE_LIMITED",
      message,
    },
  });

  expect(result.values).toEqual(
    state.values
  );

  expect(result.submission).toEqual({
    status: "error",
    message,
    errors: {},
  });

  expect(state.submission).toEqual({
    status: "submitting",
  });
});

});

describe("Error recovery and reset", () => {
  it("clears only the server error for the edited field", () => {
    const state = createState({
      submission: {
        status: "error",
        message: "Please correct the highlighted fields.",

        errors: {
          email: "Invalid email.",
          message: "Invalid message.",
        },
      },
    });

    const result = contactFormReducer(state, {
      type: "FIELD_CHANGED",
      field: "email",
      value: "updated@example.com",
    });

    expect(result.values.email).toBe(
      "updated@example.com"
    );

    expect(result.submission).toEqual({
      status: "error",
      message: "Please correct the highlighted fields.",

      errors: {
        message: "Invalid message.",
      },
    });

    expect(state.submission).toEqual({
      status: "error",
      message: "Please correct the highlighted fields.",

      errors: {
        email: "Invalid email.",
        message: "Invalid message.",
      },
    });
  });

  it("clears success feedback when a new field is edited", () => {
    const state = createState({
      submission: {
        status: "success",
        message: "Submission accepted.",
        submissionId: "test-001",
      },
    });

    const result = contactFormReducer(state, {
      type: "FIELD_CHANGED",
      field: "name",
      value: "Sam Example",
    });

    expect(result.submission).toEqual({
      status: "idle",
    });

    expect(result.values.name).toBe(
      "Sam Example"
    );
  });

  it("resets the complete form state", () => {
    const state = createState({
      touched: {
        name: true,
        email: true,
      },

      submitAttempts: 3,

      submission: {
        status: "error",
        message: "Submission failed.",
        errors: {},
      },
    });

    const result = contactFormReducer(state, {
      type: "RESET_FORM",
    });

    expect(result).toEqual(
      initialContactFormState
    );
  });
});
