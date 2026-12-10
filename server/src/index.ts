import { createServer } from "node:http";

import { createApp } from "./app.js";
import { appConfig } from "./config/appConfig.js";

import { loadDatabaseConfig } from "./config/databaseConfig.js";

import { connectDatabase } from "./database/mongoClient.js";
import {
  getContactCollection,
  getProjectCollection,
} from "./database/collections.js";
import { createMongoContactRepository } from "./repositories/mongoContactRepository.js";
import { createMongoProjectRepository } from "./repositories/mongoProjectRepository.js";

async function startServer(): Promise<void> {
  const databaseConfig = loadDatabaseConfig();

  const database = await connectDatabase(databaseConfig);

  console.log("MongoDB connected successfully.");

  const projectCollection = getProjectCollection(database.db);

  const projectRepository = createMongoProjectRepository(projectCollection);

  try {
    const contactCollection = getContactCollection(database.db);
    const projectCollection = getProjectCollection(database.db);

    const contactRepository = createMongoContactRepository(contactCollection);
    const projectRepository = createMongoProjectRepository(projectCollection);

    const app = createApp({
      contactRepository,
      projectRepository,
    });
    const server = createServer(app);

    await new Promise<void>((resolve, reject) => {
      server.once("error", reject);

      server.listen(appConfig.port, appConfig.host, () => {
        server.removeListener("error", reject);
        resolve();
      });
    });

    console.log(`Server running at http://${appConfig.host}:${appConfig.port}`);

    let shuttingDown = false;

    function shutdown(signal: string): void {
      if (shuttingDown) {
        return;
      }

      shuttingDown = true;

      console.log(`${signal} received. Shutting down...`);

      server.close((serverError) => {
        void database.client
          .close()
          .then(() => {
            console.log("MongoDB connection closed.");

            if (serverError) {
              process.exitCode = 1;
            }
          })
          .catch((error: unknown) => {
            console.error("Database shutdown failed.", error);

            process.exitCode = 1;
          });
      });
    }

    process.on("SIGINT", () => {
      shutdown("SIGINT");
    });

    process.on("SIGTERM", () => {
      shutdown("SIGTERM");
    });
  } catch (error: unknown) {
    try {
      await database.client.close();
    } catch (closeError: unknown) {
      console.error(
        "Database cleanup after startup failure failed.",
        closeError,
      );
    }

    throw error;
  }
}

void startServer().catch((error: unknown) => {
  const errorType = error instanceof Error ? error.name : "UnknownError";

  console.error(`Application startup failed (${errorType}).`);

  process.exitCode = 1;
});
