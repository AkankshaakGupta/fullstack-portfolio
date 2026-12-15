import { useEffect, useRef, useReducer } from "react";

import type { FormEvent } from "react";

import { Input } from "../ui/Input/Input";
import { Textarea } from "../ui/Textarea/Textarea";
import { Button } from "../ui/Button/Button";

import type { ContactField } from "../../types/contact";

import {
  contactFormReducer,
  initialContactFormState,
} from "../../reducers/contactFormReducer";
import { submitContact } from "../../services/contactApi";
import {
  validateContactForm,
  normalizeContactValues,
} from "../../utils/contactValidation";
import {
  CONTACT_FIELD_LIMITS,
  CONTACT_MESSAGE_MIN_LENGTH,
} from "../../config/contactConfig";
import styles from "./ContactForm.module.css";

const CONTACT_FIELDS: ContactField[] = ["name", "email", "message"];

const SUBMISSION_TIMEOUT_MS = 15_000;

export function ContactForm() {
  const [state, dispatch] = useReducer(
    contactFormReducer,
    initialContactFormState,
  );

  const { values, touched, submitAttempts, submission } = state;

  const isSubmitting = submission.status === "submitting";

  const pendingFocus = useRef<
  ContactField | "success" | "submit" | null
>(null);

const activeRequest =
  useRef<AbortController | null>(null);

const pendingIdempotencyKey = useRef<string | null>(null);

  // Derived validation state

  const errors = validateContactForm(values);

  const isValid = Object.keys(errors).length === 0;

  // Dispatch field-change action

  function updateField(field: ContactField, value: string) {
    if (values[field] !== value) {
      pendingIdempotencyKey.current = null;
    }

    dispatch({
      type: "FIELD_CHANGED",
      field,
      value,
    });
  }

  // Dispatch field-touched action

  function markTouched(field: ContactField) {
    dispatch({
      type: "FIELD_TOUCHED",
      field,
    });
  }

  // Determine error visibility

  function getFieldError(field: ContactField): string | undefined {
    const clientError =
      touched[field] || submitAttempts > 0 ? errors[field] : undefined;

    const serverError =
      submission.status === "error" ? submission.errors[field] : undefined;

    return clientError || serverError;
  }

  // Handle form submission


async function handleSubmit(
  event: FormEvent<HTMLFormElement>
) {
  event.preventDefault();

  // Immediate concurrent-request protection

  if (activeRequest.current || isSubmitting) {
    return;
  }

  pendingFocus.current = isValid
    ? null
    : CONTACT_FIELDS.find(
        (field) => Boolean(errors[field])
      ) ?? null;

  dispatch({
    type: "SUBMIT_ATTEMPTED",
  });

  // Reject invalid client-side values

  if (!isValid) {
    return;
  }

  // Create and acquire the request lock

  const controller = new AbortController();

  activeRequest.current = controller;

  dispatch({
    type: "SUBMISSION_STARTED",
  });

  // Cancel requests that exceed the timeout

  const timeoutId = window.setTimeout(() => {
    controller.abort();
  }, SUBMISSION_TIMEOUT_MS);

  try {
    const request =
      normalizeContactValues(values);
    const idempotencyKey =
      pendingIdempotencyKey.current ?? window.crypto.randomUUID();
    pendingIdempotencyKey.current = idempotencyKey;

    const response = await submitContact(
      request,
      controller.signal,
      idempotencyKey,
    );

    // Ignore results belonging to an old
    // or unmounted request.

    if (activeRequest.current !== controller) {
      return;
    }

    // Determine the accessible focus target

    if (response.success) {
      pendingIdempotencyKey.current = null;
      pendingFocus.current = "success";
    } else if (
      response.code === "VALIDATION_ERROR"
    ) {
      const serverErrors = response.errors;

      pendingFocus.current =
        CONTACT_FIELDS.find(
          (field) => Boolean(serverErrors[field])
        ) ?? "submit";
    } else {
      pendingFocus.current = "submit";
    }

    dispatch({
      type: "SUBMISSION_FINISHED",
      response,
    });
  } catch {
    // Do not dispatch after unmount

    if (activeRequest.current !== controller) {
      return;
    }

    pendingFocus.current = "submit";

    dispatch({
      type: "SUBMISSION_FAILED",

      message: controller.signal.aborted
        ? "The request timed out. Your submission could not be confirmed."
        : "Unable to confirm your submission. Please try again later.",
    });
  } finally {
    // Always release request resources

    window.clearTimeout(timeoutId);

    if (activeRequest.current === controller) {
      activeRequest.current = null;
    }
  }
}


  // Reset all form state

 function resetForm() {
  if (activeRequest.current || isSubmitting) {
    return;
  }

  pendingFocus.current = null;
  pendingIdempotencyKey.current = null;

  dispatch({
    type: "RESET_FORM",
  });
}

  // Focus the appropriate field after submission state updates.
  useEffect(() => {
    if (submission.status === "submitting") {
      return;
    }

    const target = pendingFocus.current;

    if (target !== null) {
      document.getElementById(`contact-${target}`)?.focus();
      pendingFocus.current = null;
    }
  }, [submitAttempts, submission.status]);

  // Abort an in-flight request when the component unmounts.
  useEffect(() => {
    return () => {
      const controller = activeRequest.current;
      activeRequest.current = null;
      controller?.abort();
    };
  }, []);

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit}
      aria-labelledby="contact-form-heading"
      noValidate
    >
      <h3 id="contact-form-heading" className={styles.heading}>
        Send a Message
      </h3>

      <p className={styles.intro}>
        Have an opportunity or project in mind? I'd love to hear from you.
      </p>

      <p className={styles.instructions}>
        All fields are required. This is a local development demo. Use fictional
        information for testing.
      </p>

      <Input
        id="contact-name"
        label="Full name"
        name="name"
        type="text"
        autoComplete="name"
        placeholder="Enter your name"
        disabled={isSubmitting}
        value={values.name}
        onChange={(event) => updateField("name", event.currentTarget.value)}
        onBlur={() => markTouched("name")}
        error={getFieldError("name")}
        maxLength={CONTACT_FIELD_LIMITS.name}
        required
      />

      <Input
        id="contact-email"
        label="Email address"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="alex@example.com"
        disabled={isSubmitting}
        value={values.email}
        onChange={(event) => updateField("email", event.currentTarget.value)}
        onBlur={() => markTouched("email")}
        error={getFieldError("email")}
        maxLength={CONTACT_FIELD_LIMITS.email}
        required
      />

      <div className={styles.messageField}>
        <Textarea
          id="contact-message"
          label="Message"
          name="message"
          placeholder="Tell me about your enquiry..."
          disabled={isSubmitting}
          value={values.message}
          onChange={(event) =>
            updateField("message", event.currentTarget.value)
          }
          onBlur={() => markTouched("message")}
          error={getFieldError("message")}
          rows={5}
          minLength={CONTACT_MESSAGE_MIN_LENGTH}
          maxLength={CONTACT_FIELD_LIMITS.message}
          hint="Enter between 10 and 1,000 characters."
          aria-describedby="contact-message-count"
          required
        />

        <p id="contact-message-count" className={styles.characterCount}>
          {values.message.length}/{CONTACT_FIELD_LIMITS.message} characters
        </p>
      </div>

      <div
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
      >
        {submitAttempts > 0 && !isValid && (
          <p className={styles.formError}>
            Please correct the highlighted fields.
          </p>
        )}

        {submission.status === "error" && (
          <p className={styles.formError}>{submission.message}</p>
        )}
      </div>

      <div className={styles.actions}>
        <Button
        id="contact-submit"
          type="submit"
          variant="primary"
          size="medium"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Sending..." : "Send Message"}
        </Button>

        <Button
          type="button"
          variant="secondary"
          size="medium"
          onClick={resetForm}
          disabled={isSubmitting}
        >
          Reset
        </Button>
      </div>

     
<div
  role="status"
  aria-live="polite"
  aria-atomic="true"
>
  {submission.status === "submitting" && (
    <p className={styles.feedback}>
      Submitting your enquiry...
    </p>
  )}

  {submission.status === "success" && (
    <div
      id="contact-success"
      tabIndex={-1}
      className={[
        styles.feedback,
        styles.successFeedback,
      ].join(" ")}
    >
      <p className={styles.feedbackHeading}>
        Message received
      </p>

      <p>{submission.message}</p>

      <p className={styles.referenceId}>
        Reference ID: {submission.submissionId}
      </p>
    </div>
  )}
</div>

    </form>
  );
}
