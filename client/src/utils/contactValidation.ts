
import type {
  ContactFormValues,
  ContactFieldErrors,
} from "../types/contact";
import {
  CONTACT_FIELD_LIMITS,
  CONTACT_MESSAGE_MIN_LENGTH,
} from "../config/contactConfig";

const EMAIL_PATTERN =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeContactValues(
  values: ContactFormValues
): ContactFormValues {
  return {
    name: values.name.trim(),
    email: values.email.trim(),
    message: values.message.trim(),
  };
}

export function validateContactForm(
  values: ContactFormValues
): ContactFieldErrors {
  const errors: ContactFieldErrors = {};

  const { name, email, message } =
    normalizeContactValues(values);

  // Name validation

  if (name.length === 0) {
    errors.name = "Name is required.";
  } else if (name.length > CONTACT_FIELD_LIMITS.name) {
    errors.name =
      "Name must not exceed 100 characters.";
  }

  // Email validation

  if (email.length === 0) {
    errors.email = "Email is required.";
  } else if (email.length > CONTACT_FIELD_LIMITS.email) {
    errors.email =
      "Email must not exceed 254 characters.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email =
      "Enter a valid email address.";
  }

  // Message validation

  if (message.length === 0) {
    errors.message = "Message is required.";
  } else if (message.length < CONTACT_MESSAGE_MIN_LENGTH) {
    errors.message =
      "Message must contain at least 10 characters.";
  } else if (message.length > CONTACT_FIELD_LIMITS.message) {
    errors.message =
      "Message must not exceed 1,000 characters.";
  }

  return errors;
}
