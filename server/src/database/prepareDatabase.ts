
import { MongoServerError } from "mongodb";

import {
  loadDatabaseConfig,
} from "../config/databaseConfig.js";

import {
  connectDatabase,
} from "./mongoClient.js";

import {
  ensureDatabase,
} from "./ensureDatabase.js";

async function prepareDatabase(): Promise<void> {
  const config = loadDatabaseConfig();

  if (
    config.uri !== "mongodb://127.0.0.1:27018" ||
    config.databaseName !== "portfolio_db"
  ) {
    throw new Error(
      "Database preparation is restricted to the local portfolio database."
    );
  }

  const connection = await connectDatabase(config);

  try {
    await ensureDatabase(connection.db);

    console.log(
      "Database validators and indexes are ready."
    );
  } finally {
    await connection.client.close();
  }
}

void prepareDatabase().catch((error: unknown) => {
  console.error(
    "Database preparation failed.",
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
});