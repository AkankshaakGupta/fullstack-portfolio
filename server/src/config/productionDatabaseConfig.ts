
import {
  loadDatabaseConfig,
  type DatabaseConfig,
} from "./databaseConfig.js";

export function loadProductionDatabaseConfig(
  env: NodeJS.ProcessEnv = process.env
): DatabaseConfig {

  if (env.NODE_ENV !== "production") {
    throw new Error(
      "Production database initialization requires production mode."
    );
  }

  if (
    env.CONFIRM_PRODUCTION_DB_INIT !==
    "portfolio_db"
  ) {
    throw new Error(
      "Explicit production database confirmation is required."
    );
  }

  const config = loadDatabaseConfig({
    MONGODB_URI: env.INIT_MONGODB_URI,
    MONGODB_DATABASE: env.INIT_MONGODB_DATABASE,
  });

  if (config.databaseName !== "portfolio_db") {
    throw new Error(
      "Unexpected production database name."
    );
  }

  if (!config.uri.startsWith("mongodb+srv://")) {
    throw new Error(
      "Production initialization requires an Atlas SRV URI."
    );
  }

  const expectedHost =
    env.EXPECTED_ATLAS_HOST?.trim().toLowerCase();

  let actualHost: string;

  try {
    actualHost = new URL(config.uri)
      .hostname.toLowerCase();
  } catch {
    throw new Error(
      "Invalid Atlas connection URI."
    );
  }

  if (
    !expectedHost ||
    !actualHost.endsWith(".mongodb.net") ||
    actualHost !== expectedHost
  ) {
    throw new Error(
      "Unexpected production cluster hostname."
    );
  }

  return config;
}
