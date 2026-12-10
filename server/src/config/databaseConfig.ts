
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { loadEnvFile } from "node:process";

export type DatabaseConfig = Readonly<{
  uri: string;
  databaseName: string;
  serverSelectionTimeoutMS: number;
  maxPoolSize: number;
}>;

export function loadDatabaseConfig(): DatabaseConfig {
  const envPath = resolve(process.cwd(), ".env");

  if (existsSync(envPath)) {
    loadEnvFile(envPath);
  }

  const uri = process.env.MONGODB_URI?.trim();

  const databaseName =
    process.env.MONGODB_DATABASE?.trim();

  if (!uri) {
    throw new Error("MONGODB_URI is required.");
  }

  if (!databaseName) {
    throw new Error("MONGODB_DATABASE is required.");
  }

  if (
    !uri.startsWith("mongodb://") &&
    !uri.startsWith("mongodb+srv://")
  ) {
    throw new Error("Invalid MongoDB URI scheme.");
  }

  return {
    uri,
    databaseName,
    serverSelectionTimeoutMS: 5000,
    maxPoolSize: 10,
  };
}
