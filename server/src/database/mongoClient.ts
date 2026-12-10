
import {
  MongoClient,
  type Db,
} from "mongodb";

import type {
  DatabaseConfig,
} from "../config/databaseConfig.js";

export type DatabaseConnection = Readonly<{
  client: MongoClient;
  db: Db;
}>;

export async function connectDatabase(
  config: DatabaseConfig
): Promise<DatabaseConnection> {
  const client = new MongoClient(config.uri, {
    serverSelectionTimeoutMS:
      config.serverSelectionTimeoutMS,

    maxPoolSize: config.maxPoolSize,
  });

  try {
    await client.connect();

    const db = client.db(config.databaseName);

    await db.command({ ping: 1 });

    return {
      client,
      db,
    };
  } catch (error: unknown) {
    await client.close().catch(() => {
      // Preserve the original connection error.
    });

    throw error;
  }
}
