
import {
  describe,
  it,
  expect,
} from "vitest";

import {
  escapeRegex,
} from "../src/utils/escapeRegex.js";

describe("escapeRegex", () => {
  it("preserves ordinary text", () => {
    expect(
      escapeRegex("React Portfolio"),
    ).toBe("React Portfolio");
  });

  it("handles an empty string", () => {
    expect(escapeRegex("")).toBe("");
  });

  it.each([
    ["C++", "C\\+\\+"],
    ["React.js", "React\\.js"],
    [".*", "\\.\\*"],
    ["(React)", "\\(React\\)"],
    ["[Angular]", "\\[Angular\\]"],
    ["$100", "\\$100"],
    ["a|b", "a\\|b"],
    ["a?b", "a\\?b"],
    ["a^b", "a\\^b"],
    ["a{2}", "a\\{2\\}"],
    ["a\\b", "a\\\\b"],
  ])(
    "escapes %s correctly",
    (input, expected) => {
      expect(
        escapeRegex(input),
      ).toBe(expected);
    },
  );

  it("matches literal dots", () => {
    const pattern = new RegExp(
      escapeRegex("React.js"),
      "i",
    );

    expect(pattern.test("React.js")).toBe(true);
    expect(pattern.test("ReactXjs")).toBe(false);
  });

  it("does not treat wildcard input as a wildcard", () => {
    const pattern = new RegExp(
      escapeRegex(".*"),
      "i",
    );

    expect(pattern.test(".*")).toBe(true);
    expect(pattern.test("React")).toBe(false);
  });
});
