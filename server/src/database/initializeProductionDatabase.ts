
import { MongoServerError } from "mongodb";

import {
  loadProductionDatabaseConfig,
} from "../config/productionDatabaseConfig.js";

import {
  connectDatabase,
} from "./mongoClient.js";

import {
  ensureDatabase,
} from "./ensureDatabase.js";

import {
  getProjectCollection,
} from "./collections.js";

import {
  seedProjects,
} from "./seedProjects.js";

import {
  projects,
} from "../data/projects.js";

async function initializeProductionDatabase():
  Promise<void> {

  const config =
    loadProductionDatabaseConfig();

  const connection =
    await connectDatabase(config);

  try {
    console.log(
      "Preparing production database."
    );

    await ensureDatabase(connection.db);

    console.log(
      "Collection validators and indexes are ready."
    );

    const result = await seedProjects(
      getProjectCollection(connection.db),
      projects
    );

    console.log("Production project seed completed.");

    console.table(result);

  } finally {
    await connection.client.close();

    console.log("Database connection closed.");
  }
}

void initializeProductionDatabase().catch(
  (error: unknown) => {
    console.error(
      "Production database initialization failed.",
      {
        type:
          error instanceof Error
            ? error.name
            : "UnknownError",

        code:
          error instanceof MongoServerError
            ? error.code
            : undefined,
      }
    );

    process.exitCode = 1;
  }
);
