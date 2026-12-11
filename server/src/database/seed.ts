
import {
  loadRuntimeEnvironment,
} from "../config/runtimeEnv.js";

import {
  connectDatabase,
} from "./mongoClient.js";

import {
  getProjectCollection,
} from "./collections.js";

import {
  seedProjects,
} from "./seedProjects.js";

import {
  projects,
} from "../data/projects.js";
import { loadDatabaseConfig } from "../config/databaseConfig.js";

async function runSeed(): Promise<void> {
  const environment = loadRuntimeEnvironment();
  const config = loadDatabaseConfig(environment);

  // Protect this development-only seed script
  // from accidentally targeting another database.
  if (
    config.uri !== "mongodb://127.0.0.1:27018" ||
    config.databaseName !== "portfolio_db"
  ) {
    throw new Error(
      "Seed script is restricted to the local portfolio database."
    );
  }

  const connection = await connectDatabase(config);

  try {
    const collection =
      getProjectCollection(connection.db);

    const result = await seedProjects(
      collection,
      projects
    );

    console.log("Project seeding completed.");
    console.table(result);
  } finally {
    await connection.client.close();

    console.log("Database connection closed.");
  }
}

void runSeed().catch((error: unknown) => {
  console.error(
    "Project seeding failed:",
    error instanceof Error
      ? error.name
      : "UnknownError"
  );

  process.exitCode = 1;
});
