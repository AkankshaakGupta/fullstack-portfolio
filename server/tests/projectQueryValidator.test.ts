
import {
  describe,
  it,
  expect,
} from "vitest";

import {
  PROJECT_QUERY_LIMITS,
} from "@portfolio/contracts";

import {
  validateProjectQuery,
} from "../src/validators/projectQueryValidator.js";

describe("Project query validator", () => {

  // ===================================
  // Default values
  // ===================================

  describe("Default values", () => {
    it("returns defaults for an empty query", () => {
      expect(validateProjectQuery({})).toEqual({
        valid: true,
        values: {
          page: PROJECT_QUERY_LIMITS.defaultPage,
          pageSize: PROJECT_QUERY_LIMITS.defaultPageSize,
          search: "",
          technology: "All",
        },
      });
    });

    it("uses defaults for omitted parameters", () => {
      expect(
        validateProjectQuery({ page: "2" })
      ).toEqual({
        valid: true,
        values: {
          page: 2,
          pageSize: PROJECT_QUERY_LIMITS.defaultPageSize,
          search: "",
          technology: "All",
        },
      });
    });
  });

  // ===================================
  // Valid queries and normalization
  // ===================================

  describe("Valid queries", () => {
    it("accepts all supported parameters", () => {
      expect(
        validateProjectQuery({
          page: "2",
          pageSize: "5",
          search: "React",
          technology: "React",
        })
      ).toEqual({
        valid: true,
        values: {
          page: 2,
          pageSize: 5,
          search: "React",
          technology: "React",
        },
      });
    });

    it("trims search values", () => {
      expect(
        validateProjectQuery({
          search: "  React portfolio  ",
        })
      ).toMatchObject({
        valid: true,
        values: {
          search: "React portfolio",
        },
      });
    });

    it("normalizes whitespace-only search", () => {
      expect(
        validateProjectQuery({ search: "   " })
      ).toMatchObject({
        valid: true,
        values: {
          search: "",
        },
      });
    });

    it.each([
      ["all", "All"],
      ["ANGULAR", "Angular"],
      ["react", "React"],
      ["  ReAcT  ", "React"],
    ])(
      "normalizes technology %s to %s",
      (input, expected) => {
        expect(
          validateProjectQuery({
            technology: input,
          })
        ).toMatchObject({
          valid: true,
          values: {
            technology: expected,
          },
        });
      }
    );
  });

  // ===================================
  // Page validation
  // ===================================

  describe("Page validation", () => {
    it.each([
      "0",
      "-1",
      "1.5",
      "abc",
      "2abc",
      "1e3",
      "",
      "01",
      " 2 ",
      "9007199254740992",
      2,
      null,
      ["1", "2"],
      { value: "2" },
    ])("rejects invalid page: %j", (page) => {
      expect(
        validateProjectQuery({ page })
      ).toMatchObject({
        valid: false,
        errors: {
          page: expect.any(String),
        },
      });
    });

    it("accepts the minimum page", () => {
      expect(
        validateProjectQuery({ page: "1" })
      ).toMatchObject({
        valid: true,
        values: { page: 1 },
      });
    });

    it("accepts the maximum page", () => {
      expect(
        validateProjectQuery({
          page: String(PROJECT_QUERY_LIMITS.maxPage),
        })
      ).toMatchObject({
        valid: true,
        values: {
          page: PROJECT_QUERY_LIMITS.maxPage,
        },
      });
    });

    it("rejects a page above the maximum", () => {
      expect(
        validateProjectQuery({
          page: String(
            PROJECT_QUERY_LIMITS.maxPage + 1
          ),
        })
      ).toMatchObject({
        valid: false,
        errors: {
          page: expect.any(String),
        },
      });
    });
  });

  // ===================================
  // Page size validation
  // ===================================

  describe("Page size validation", () => {
    it.each([
      "0",
      "-5",
      "2.5",
      "invalid",
      "",
      10,
      null,
      ["5", "10"],
    ])(
      "rejects invalid page size: %j",
      (pageSize) => {
        expect(
          validateProjectQuery({ pageSize })
        ).toMatchObject({
          valid: false,
          errors: {
            pageSize: expect.any(String),
          },
        });
      }
    );

    it("accepts the minimum page size", () => {
      expect(
        validateProjectQuery({ pageSize: "1" })
      ).toMatchObject({
        valid: true,
        values: { pageSize: 1 },
      });
    });

    it("accepts the maximum page size", () => {
      expect(
        validateProjectQuery({
          pageSize: String(
            PROJECT_QUERY_LIMITS.maxPageSize
          ),
        })
      ).toMatchObject({
        valid: true,
        values: {
          pageSize: PROJECT_QUERY_LIMITS.maxPageSize,
        },
      });
    });

    it("rejects a page size above the maximum", () => {
      expect(
        validateProjectQuery({
          pageSize: String(
            PROJECT_QUERY_LIMITS.maxPageSize + 1
          ),
        })
      ).toMatchObject({
        valid: false,
        errors: {
          pageSize: expect.any(String),
        },
      });
    });
  });

  // ===================================
  // Search validation
  // ===================================

  describe("Search validation", () => {
    it("accepts the maximum search length", () => {
      const search = "a".repeat(
        PROJECT_QUERY_LIMITS.maxSearchLength
      );

      expect(
        validateProjectQuery({ search })
      ).toMatchObject({
        valid: true,
        values: { search },
      });
    });

    it("rejects search above the maximum length", () => {
      const search = "a".repeat(
        PROJECT_QUERY_LIMITS.maxSearchLength + 1
      );

      expect(
        validateProjectQuery({ search })
      ).toMatchObject({
        valid: false,
        errors: {
          search: expect.any(String),
        },
      });
    });

    it.each([
      123,
      null,
      ["React", "Angular"],
      { text: "React" },
    ])("rejects non-string search: %j", (search) => {
      expect(
        validateProjectQuery({ search })
      ).toMatchObject({
        valid: false,
        errors: {
          search: expect.any(String),
        },
      });
    });
  });

  // ===================================
  // Technology validation
  // ===================================

  describe("Technology validation", () => {
    it.each([
      "Vue",
      "Python",
      "",
      "   ",
      123,
      null,
      ["React", "Angular"],
      { value: "React" },
    ])(
      "rejects unsupported technology: %j",
      (technology) => {
        expect(
          validateProjectQuery({ technology })
        ).toMatchObject({
          valid: false,
          errors: {
            technology: expect.any(String),
          },
        });
      }
    );
  });

  // ===================================
  // Query structure validation
  // ===================================

  describe("Query structure validation", () => {
    it.each([
      null,
      undefined,
      [],
      "invalid",
      123,
      true,
    ])("rejects malformed query: %j", (query) => {
      expect(
        validateProjectQuery(query)
      ).toMatchObject({
        valid: false,
        errors: {
          query: expect.any(String),
        },
      });
    });

    it("rejects unsupported query parameters", () => {
      expect(
        validateProjectQuery({
          page: "1",
          unsupported: "value",
        })
      ).toMatchObject({
        valid: false,
        errors: {
          query: expect.any(String),
        },
      });
    });

    it("rejects an unsupported nested query key", () => {
      expect(
        validateProjectQuery({
          "page[$gt]": "0",
        })
      ).toMatchObject({
        valid: false,
        errors: {
          query: expect.any(String),
        },
      });
    });

    it("returns multiple validation errors", () => {
      expect(
        validateProjectQuery({
          page: "-1",
          pageSize: "0",
          search: 123,
          technology: "Vue",
          unknown: "value",
        })
      ).toMatchObject({
        valid: false,
        errors: {
          page: expect.any(String),
          pageSize: expect.any(String),
          search: expect.any(String),
          technology: expect.any(String),
          query: expect.any(String),
        },
      });
    });
  });
});
