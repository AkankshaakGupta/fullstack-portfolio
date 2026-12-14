
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",

    globals: false,

    include: [
      "tests/**/*.test.ts",
    ],

    coverage: {
      provider: "v8",

      reporter: [
        "text",
        "html",
        "json-summary",
      ],

      reportsDirectory: "./coverage",

      thresholds: {
        statements: 75,
        branches: 80,
        functions: 70,
        lines: 75,
      },

      include: [
        "src/**/*.ts",
      ],

      exclude: [
        "src/**/*.test.ts",
        "src/**/*.spec.ts",
        "src/**/*.d.ts",
      ],

      clean: true,
    },
  },
});
