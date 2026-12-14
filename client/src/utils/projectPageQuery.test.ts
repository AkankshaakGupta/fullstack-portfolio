
import {
  describe,
  it,
  expect,
} from "vitest";

import {
  PROJECT_QUERY_LIMITS,
} from "@portfolio/contracts";

import {
  readProjectPageQuery,
} from "./projectPageQuery";

describe("readProjectPageQuery", () => {
  it("returns default values", () => {
    expect(
      readProjectPageQuery(
        new URLSearchParams(),
      ),
    ).toEqual({
      page: PROJECT_QUERY_LIMITS.defaultPage,
      pageSize:
        PROJECT_QUERY_LIMITS.defaultPageSize,
      search: "",
      technology: "All",
    });
  });

  it("reads valid URL parameters", () => {
    const params = new URLSearchParams({
      page: "2",
      pageSize: "5",
      search: "React",
      technology: "React",
    });

    expect(
      readProjectPageQuery(params),
    ).toEqual({
      page: 2,
      pageSize: 5,
      search: "React",
      technology: "React",
    });
  });

  it.each([
    "0",
    "-1",
    "abc",
    "1.5",
    "01",
    String(PROJECT_QUERY_LIMITS.maxPage + 1),
  ])(
    "normalizes invalid page %s",
    (page) => {
      const params = new URLSearchParams({
        page,
      });

      expect(
        readProjectPageQuery(params).page,
      ).toBe(
        PROJECT_QUERY_LIMITS.defaultPage,
      );
    },
  );

  it("normalizes excessive page size", () => {
    const params = new URLSearchParams({
      pageSize: String(
        PROJECT_QUERY_LIMITS.maxPageSize + 1,
      ),
    });

    expect(
      readProjectPageQuery(params).pageSize,
    ).toBe(
      PROJECT_QUERY_LIMITS.defaultPageSize,
    );
  });

  it("accepts the inclusive page and page-size boundaries", () => {
    const params = new URLSearchParams({
      page: String(PROJECT_QUERY_LIMITS.maxPage),
      pageSize: String(PROJECT_QUERY_LIMITS.maxPageSize),
    });

    expect(readProjectPageQuery(params).page).toBe(
      PROJECT_QUERY_LIMITS.maxPage,
    );

    expect(readProjectPageQuery(params).pageSize).toBe(
      PROJECT_QUERY_LIMITS.maxPageSize,
    );
  });

  it.each([
    ["  ", ""],
    ["+React", "+React"],
    ["%React%", "%React%"],
  ])("normalizes search value %j", (search, expected) => {
    const params = new URLSearchParams({ search });

    expect(readProjectPageQuery(params).search).toBe(expected);
  });

  it("preserves an exact-length search and truncates larger input", () => {
    const exactLength = "r".repeat(
      PROJECT_QUERY_LIMITS.maxSearchLength,
    );
    const tooLong = `${exactLength}extra`;

    expect(
      readProjectPageQuery(
        new URLSearchParams({ search: exactLength }),
      ).search,
    ).toBe(exactLength);

    expect(
      readProjectPageQuery(
        new URLSearchParams({ search: tooLong }),
      ).search,
    ).toBe(exactLength);
  });

  it("normalizes unknown technologies", () => {
    const params = new URLSearchParams({
      technology: "Unknown",
    });

    expect(
      readProjectPageQuery(params).technology,
    ).toBe("All");
  });

  it("normalizes technology casing", () => {
    const params = new URLSearchParams({
      technology: "  rEaCt  ",
    });

    expect(
      readProjectPageQuery(params).technology,
    ).toBe("React");
  });

  it("trims search text", () => {
    const params = new URLSearchParams({
      search: "  React Portfolio  ",
    });

    expect(
      readProjectPageQuery(params).search,
    ).toBe("React Portfolio");
  });

  it("limits excessive search length", () => {
    const params = new URLSearchParams({
      search: "a".repeat(
        PROJECT_QUERY_LIMITS.maxSearchLength + 1,
      ),
    });

    expect(
      readProjectPageQuery(params).search.length,
    ).toBe(
      PROJECT_QUERY_LIMITS.maxSearchLength,
    );
  });

  it("preserves encoded search characters", () => {
    const params = new URLSearchParams({
      search: "C++ & React",
    });

    expect(
      readProjectPageQuery(params).search,
    ).toBe("C++ & React");
  });

  it("ignores unrelated URL parameters", () => {
    const params = new URLSearchParams({
      page: "2",
      source: "portfolio",
    });

    expect(
      readProjectPageQuery(params),
    ).not.toHaveProperty("source");

    expect(params.get("source"))
      .toBe("portfolio");
  });
});
