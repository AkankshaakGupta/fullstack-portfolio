
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globals: false,

    include: [
      "tests/mongo/**/*.mongo.integration.ts",
    ],

    testTimeout: 20000,
    hookTimeout: 30000,
  },
});
