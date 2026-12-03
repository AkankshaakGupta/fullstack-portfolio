
import type {
  ContactFormValues,
  ContactField,
  ContactFieldErrors,
  ContactSubmissionResponse,
} from "../types/contact";

type TouchedFields =
  Partial<Record<ContactField, boolean>>;

// Submission lifecycle

export type SubmissionState =
  | {
      status: "idle";
    }
  | {
      status: "submitting";
    }
  | {
      status: "success";
      message: string;
      submissionId: string;
    }
  | {
      status: "error";
      message: string;
      errors: ContactFieldErrors;
    };

// Complete form state

export type ContactFormState = {
  values: ContactFormValues;
  touched: TouchedFields;
  submitAttempts: number;
  submission: SubmissionState;
};

// Initial state

export const initialContactFormState: ContactFormState = {
  values: {
    name: "",
    email: "",
    message: "",
  },

  touched: {},

  submitAttempts: 0,

  submission: {
    status: "idle",
  },
};

// Supported actions

export type ContactFormAction =
  | {
      type: "FIELD_CHANGED";
      field: ContactField;
      value: string;
    }
  | {
      type: "FIELD_TOUCHED";
      field: ContactField;
    }
  | {
      type: "SUBMIT_ATTEMPTED";
    }
  | {
      type: "SUBMISSION_STARTED";
    }
  | {
      type: "SUBMISSION_FINISHED";
      response: ContactSubmissionResponse;
    }
  | {
      type: "SUBMISSION_FAILED";
      message: string;
    }
  | {
      type: "RESET_FORM";
    };

// Reducer


export function contactFormReducer(
  state: ContactFormState,
  action: ContactFormAction
): ContactFormState {
  switch (action.type) {
    case "FIELD_CHANGED": {
      if (state.submission.status === "submitting") {
        return state;
      }

      let submission: SubmissionState = {
        status: "idle",
      };

      if (state.submission.status === "error") {
        const remainingErrors = {
          ...state.submission.errors,
        };

        delete remainingErrors[action.field];

        if (Object.keys(remainingErrors).length > 0) {
          submission = {
            status: "error",
            message:
              "Please correct the highlighted fields.",
            errors: remainingErrors,
          };
        }
      }

      return {
        ...state,

        values: {
          ...state.values,
          [action.field]: action.value,
        },

        submission,
      };
    }

    case "FIELD_TOUCHED":
      return {
        ...state,

        touched: {
          ...state.touched,
          [action.field]: true,
        },
      };

    case "SUBMIT_ATTEMPTED":
      if (state.submission.status === "submitting") {
        return state;
      }

      return {
        ...state,

        submitAttempts: state.submitAttempts + 1,

        submission: {
          status: "idle",
        },
      };

    case "SUBMISSION_STARTED":
      if (state.submission.status === "submitting") {
        return state;
      }

      return {
        ...state,

        submission: {
          status: "submitting",
        },
      };

    case "SUBMISSION_FINISHED": {
      if (state.submission.status !== "submitting") {
        return state;
      }

      const response = action.response;

      if (response.success) {
        // Clear form fields and interaction history,
        // but preserve the server confirmation.

        return {
          ...initialContactFormState,

          submission: {
            status: "success",
            message: response.message,
            submissionId: response.submissionId,
          },
        };
      }

      return {
        ...state,

        submission: {
          status: "error",
          message: response.message,

          errors:
            response.code === "VALIDATION_ERROR"
              ? response.errors
              : {},
        },
      };
    }

    case "SUBMISSION_FAILED":
      if (state.submission.status !== "submitting") {
        return state;
      }

      return {
        ...state,

        submission: {
          status: "error",
          message: action.message,
          errors: {},
        },
      };

    case "RESET_FORM":
      if (state.submission.status === "submitting") {
        return state;
      }

      return initialContactFormState;
  }
}

