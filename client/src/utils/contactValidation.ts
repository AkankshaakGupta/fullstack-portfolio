
import type {
  ContactFormValues,
  ContactFieldErrors,
} from "../types/contact";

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
  } else if (name.length > 100) {
    errors.name =
      "Name must not exceed 100 characters.";
  }

  // Email validation

  if (email.length === 0) {
    errors.email = "Email is required.";
  } else if (email.length > 254) {
    errors.email =
      "Email must not exceed 254 characters.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email =
      "Enter a valid email address.";
  }

  // Message validation

  if (message.length === 0) {
    errors.message = "Message is required.";
  } else if (message.length < 10) {
    errors.message =
      "Message must contain at least 10 characters.";
  } else if (message.length > 1000) {
    errors.message =
      "Message must not exceed 1,000 characters.";
  }

  return errors;
}
