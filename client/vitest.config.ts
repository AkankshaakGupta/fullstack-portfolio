import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],

  test: {
    environment: "jsdom",

    testTimeout: 15_000,

    globals: false,

    setupFiles: ["./src/test/setup.ts"],

    include: ["src/**/*.test.{ts,tsx,mjs}"],

    maxWorkers: 2,

    coverage: {
      provider: "v8",

      reporter: ["text", "html", "json-summary"],

      reportsDirectory: "./coverage",

      include: ["src/**/*.{ts,tsx}"],

      exclude: [
        "src/**/*.test.{ts,tsx}",
        "src/**/*.spec.{ts,tsx}",
        "src/test/**",
        "src/**/*.d.ts",
        "src/**/__tests__/**",
        "src/**/__mocks__/**",
      ],

      clean: true,
    },
  },
});
