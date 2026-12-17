
import {
  describe,
  it,
  expect,
} from "vitest";

import {
  loadProductionDatabaseConfig,
} from "../src/config/productionDatabaseConfig.js";

const validEnvironment = {
  NODE_ENV: "production",

  CONFIRM_PRODUCTION_DB_INIT:
    "portfolio_db",

  INIT_MONGODB_URI:
    "mongodb+srv://example.mongodb.net/",

  INIT_MONGODB_DATABASE:
    "portfolio_db",

  EXPECTED_ATLAS_HOST:
    "example.mongodb.net",
};

describe("Production database configuration", () => {

  it("accepts the explicitly confirmed Atlas target", () => {
    const config =
      loadProductionDatabaseConfig(
        validEnvironment
      );

    expect(config.databaseName)
      .toBe("portfolio_db");
  });

  it.each([
    { NODE_ENV: "development" },

    { NODE_ENV: "test" },

    { CONFIRM_PRODUCTION_DB_INIT: "" },

    { INIT_MONGODB_DATABASE: "portfolio_test" },

    {
      INIT_MONGODB_URI:
        "mongodb://127.0.0.1:27018",
    },

    {
      EXPECTED_ATLAS_HOST:
        "another.mongodb.net",
    },

    { EXPECTED_ATLAS_HOST: "" },

    { INIT_MONGODB_URI: "" },

    {
      INIT_MONGODB_URI:
        "mongodb+srv://example.org/",
      EXPECTED_ATLAS_HOST:
        "example.org",
    },

  ])("rejects an unsafe configuration %j", (override) => {

    expect(() =>
      loadProductionDatabaseConfig({
        ...validEnvironment,
        ...override,
      })
    ).toThrow();
  });
});
