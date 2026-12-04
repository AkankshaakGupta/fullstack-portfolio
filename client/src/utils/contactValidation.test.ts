import {
  describe,
  it,
  expect,
} from "vitest";

import { normalizeContactValues, validateContactForm } from "./contactValidation";

import type {
  ContactFormValues,
} from "../types/contact";

// Reusable test data factory

function createValidValues(
  overrides: Partial<ContactFormValues> = {}
): ContactFormValues {
  return {
    name: "Alex Example",
    email: "alex@example.com",
    message: "This is a sample enquiry.",
    ...overrides,
  };
}


describe("normalizeContactValues", () => {
  it("removes surrounding whitespace", () => {
    const values = createValidValues({
      name: "  Alex Example  ",
      email: "  alex@example.com  ",
      message: "  This is a sample enquiry.  ",
    });

    const result = normalizeContactValues(values);

    expect(result).toEqual({
      name: "Alex Example",
      email: "alex@example.com",
      message: "This is a sample enquiry.",
    });
  });

  it("preserves whitespace inside values", () => {
    const values = createValidValues({
      name: "Alex  Example",
      message: "First line\nSecond line",
    });

    const result = normalizeContactValues(values);

    expect(result.name).toBe("Alex  Example");

    expect(result.message).toBe(
      "First line\nSecond line"
    );
  });

  it("normalizes whitespace-only values to empty strings", () => {
    const values = createValidValues({
      name: "   ",
      email: "\t",
      message: "\n ",
    });

    expect(
      normalizeContactValues(values)
    ).toEqual({
      name: "",
      email: "",
      message: "",
    });
  });

  it("does not mutate the original values", () => {
    const values = createValidValues({
      name: "  Alex Example  ",
    });

    const original = { ...values };

    normalizeContactValues(values);

    expect(values).toEqual(original);
  });

  it("returns a new object", () => {
    const values = createValidValues();

    const result = normalizeContactValues(values);

    expect(result).not.toBe(values);

    expect(result).toEqual(values);
  });

  it("is idempotent", () => {
    const values = createValidValues({
      name: "  Alex Example  ",
    });

    const once = normalizeContactValues(values);

    const twice = normalizeContactValues(once);

    expect(twice).toEqual(once);
  });
});


describe("validateContactForm", () => {
  it("returns no errors for valid values", () => {
    const values = createValidValues();

    expect(
      validateContactForm(values)
    ).toEqual({});
  });

  it("returns errors for all empty fields", () => {
    const values: ContactFormValues = {
      name: "",
      email: "",
      message: "",
    };

    expect(
      validateContactForm(values)
    ).toEqual({
      name: "Name is required.",
      email: "Email is required.",
      message: "Message is required.",
    });
  });

  it("rejects whitespace-only fields", () => {
    const values: ContactFormValues = {
      name: "   ",
      email: "\t",
      message: "\n ",
    };

    expect(
      validateContactForm(values)
    ).toEqual({
      name: "Name is required.",
      email: "Email is required.",
      message: "Message is required.",
    });
  });

  it("validates normalized values", () => {
    const values = createValidValues({
      name: "  Alex Example  ",
      email: "  alex@example.com  ",
      message: "  This is a sample enquiry.  ",
    });

    expect(
      validateContactForm(values)
    ).toEqual({});
  });

  it("returns errors only for invalid fields", () => {
    const values = createValidValues({
      email: "invalid",
    });

    expect(
      validateContactForm(values)
    ).toEqual({
      email: "Enter a valid email address.",
    });
  });

  it("does not mutate submitted values", () => {
    const values = createValidValues({
      name: "  Alex Example  ",
      email: "invalid",
    });

    const original = { ...values };

    validateContactForm(values);

    expect(values).toEqual(original);
  });
});


describe("Name validation", () => {
  it.each([1, 99, 100])(
    "accepts a name containing %i characters",
    (length) => {
      const values = createValidValues({
        name: "a".repeat(length),
      });

      expect(
        validateContactForm(values).name
      ).toBeUndefined();
    }
  );

  it.each([101, 150])(
    "rejects a name containing %i characters",
    (length) => {
      const values = createValidValues({
        name: "a".repeat(length),
      });

      expect(
        validateContactForm(values).name
      ).toBe(
        "Name must not exceed 100 characters."
      );
    }
  );

  it("checks name length after trimming", () => {
    const values = createValidValues({
      name: `  ${"a".repeat(100)}  `,
    });

    expect(
      validateContactForm(values).name
    ).toBeUndefined();
  });
});


describe("Email validation", () => {
  it.each([
    "alex@example.com",
    "alex.smith@example.com",
    "alex+test@example.com",
    "alex@sub.example.com",
    "ALEX@EXAMPLE.COM",
  ])(
    "accepts basic email syntax: %s",
    (email) => {
      const values = createValidValues({
        email,
      });

      expect(
        validateContactForm(values).email
      ).toBeUndefined();
    }
  );

  it.each([
    "invalid",
    "alex@",
    "@example.com",
    "alex@example",
    "alex smith@example.com",
    "alex@@example.com",
    "alex@example.",
  ])(
    "rejects invalid email syntax: %s",
    (email) => {
      const values = createValidValues({
        email,
      });

      expect(
        validateContactForm(values).email
      ).toBe(
        "Enter a valid email address."
      );
    }
  );

  it("accepts an email at the configured length limit", () => {
    const email =
      `${"a".repeat(64)}@` +
      `${"b".repeat(63)}.` +
      `${"c".repeat(63)}.` +
      `${"d".repeat(57)}.com`;

    expect(email.length).toBe(254);

    const values = createValidValues({
      email,
    });

    expect(
      validateContactForm(values).email
    ).toBeUndefined();
  });

  it("rejects an email exceeding the length limit", () => {
    const email =
      `${"a".repeat(64)}@` +
      `${"b".repeat(63)}.` +
      `${"c".repeat(63)}.` +
      `${"d".repeat(58)}.com`;

    expect(email.length).toBe(255);

    const values = createValidValues({
      email,
    });

    expect(
      validateContactForm(values).email
    ).toBe(
      "Email must not exceed 254 characters."
    );
  });
});


describe("Message validation", () => {
  it.each([
    10,
    11,
    100,
    999,
    1000,
  ])(
    "accepts a message containing %i characters",
    (length) => {
      const values = createValidValues({
        message: "a".repeat(length),
      });

      expect(
        validateContactForm(values).message
      ).toBeUndefined();
    }
  );

  it.each([1, 5, 9])(
    "rejects a message containing %i characters",
    (length) => {
      const values = createValidValues({
        message: "a".repeat(length),
      });

      expect(
        validateContactForm(values).message
      ).toBe(
        "Message must contain at least 10 characters."
      );
    }
  );

  it.each([1001, 1100])(
    "rejects an oversized message of %i characters",
    (length) => {
      const values = createValidValues({
        message: "a".repeat(length),
      });

      expect(
        validateContactForm(values).message
      ).toBe(
        "Message must not exceed 1,000 characters."
      );
    }
  );

  it("checks minimum length after trimming", () => {
    const values = createValidValues({
      message: "   short   ",
    });

    expect(
      validateContactForm(values).message
    ).toBe(
      "Message must contain at least 10 characters."
    );
  });

  it("checks maximum length after trimming", () => {
    const values = createValidValues({
      message: `  ${"a".repeat(1000)}  `,
    });

    expect(
      validateContactForm(values).message
    ).toBeUndefined();
  });
});
