

import {
  describe,
  it,
  expect,
} from "vitest";

import {
  validateContactSubmission,
} from "../src/validators/contactValidator.js";

import type {
  ContactValues,
} from "../src/models/contact.js";

function createValidValues(
  overrides: Partial<ContactValues> = {}
): ContactValues {
  return {
    name: "Alex Example",
    email: "alex@example.com",
    message: "This is a sample enquiry.",
    ...overrides,
  };
}

describe("Contact validator", () => {
  it.each([
    null,
    undefined,
    [],
    "invalid input",
    42,
  ])(
    "rejects invalid request structure: %j",
    (body) => {
      expect(
        validateContactSubmission(body)
      ).toEqual({
        valid: false,
        message: "A JSON object is required.",
        errors: {},
      });
    }
  );

  it("rejects missing fields", () => {
    expect(
      validateContactSubmission({})
    ).toMatchObject({
      valid: false,

      errors: {
        name: "Name must be a string.",
        email: "Email must be a string.",
        message: "Message must be a string.",
      },
    });
  });

  it("rejects incorrect field types", () => {
    expect(
      validateContactSubmission({
        name: 123,
        email: true,
        message: ["Invalid message"],
      })
    ).toMatchObject({
      valid: false,

      errors: {
        name: "Name must be a string.",
        email: "Email must be a string.",
        message: "Message must be a string.",
      },
    });
  });

  it("accepts and normalizes valid input", () => {
    const values = createValidValues({
      name: "  Alex Example  ",
      email: "  alex@example.com  ",
      message: "  This is a sample enquiry.  ",
    });

    const original = { ...values };

    expect(
      validateContactSubmission(values)
    ).toEqual({
      valid: true,
      values: createValidValues(),
    });

    expect(values).toEqual(original);
  });

  it("rejects whitespace-only fields", () => {
    expect(
      validateContactSubmission({
        name: "   ",
        email: "\t",
        message: "\n ",
      })
    ).toMatchObject({
      valid: false,

      errors: {
        name: "Name is required.",
        email: "Email is required.",
        message: "Message is required.",
      },
    });
  });

  it("rejects an invalid email address", () => {
    const values = createValidValues({
      email: "invalid-email",
    });

    expect(
      validateContactSubmission(values)
    ).toMatchObject({
      valid: false,

      errors: {
        email: "Enter a valid email address.",
      },
    });
  });
});

describe("Contact validator — boundaries", () => {
  it.each([
    {
      field: "name",
      length: 100,
      error: undefined,
    },
    {
      field: "name",
      length: 101,
      error: "Name must not exceed 100 characters.",
    },
    {
      field: "message",
      length: 9,
      error: "Message must contain at least 10 characters.",
    },
    {
      field: "message",
      length: 10,
      error: undefined,
    },
    {
      field: "message",
      length: 1000,
      error: undefined,
    },
    {
      field: "message",
      length: 1001,
      error: "Message must not exceed 1,000 characters.",
    },
  ] as const)(
    "validates $field at length $length",
    ({ field, length, error }) => {
      const values = createValidValues({
        [field]: "a".repeat(length),
      });

      const result =
        validateContactSubmission(values);

      if (error === undefined) {
        expect(result.valid).toBe(true);
      } else {
        expect(result).toMatchObject({
          valid: false,
          errors: {
            [field]: error,
          },
        });
      }
    }
  );

  it.each([254, 255])(
    "validates an email containing %i characters",
    (length) => {
      const prefix =
        `${"a".repeat(64)}@` +
        `${"b".repeat(63)}.` +
        `${"c".repeat(63)}.`;

      const suffix = ".com";

      const remaining =
        length - prefix.length - suffix.length;

      const email =
        prefix +
        "d".repeat(remaining) +
        suffix;

      // Verify the test fixture itself
      expect(email.length).toBe(length);

      const values = createValidValues({
        email,
      });

      const result =
        validateContactSubmission(values);

      if (length === 254) {
        expect(result.valid).toBe(true);
      } else {
        expect(result).toMatchObject({
          valid: false,

          errors: {
            email: "Email must not exceed 254 characters.",
          },
        });
      }
    }
  );
});
