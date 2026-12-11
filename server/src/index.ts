import { createServer } from "node:http";

import { createApp } from "./app.js";
import { loadAppConfig } from "./config/appConfig.js";
import { loadRuntimeEnvironment } from "./config/runtimeEnv.js";

import { loadDatabaseConfig } from "./config/databaseConfig.js";

import { connectDatabase } from "./database/mongoClient.js";
import {
  getContactCollection,
  getProjectCollection,
} from "./database/collections.js";
import { createMongoContactRepository } from "./repositories/mongoContactRepository.js";
import { createMongoProjectRepository } from "./repositories/mongoProjectRepository.js";
import { RESILIENCE_CONFIG } from "./config/resilienceConfig.js";
import { createReadinessCheck } from "./database/databaseReadiness.js";
import { createGracefulShutdown } from "./lifecycle/gracefulShutdown.js";

async function startServer(): Promise<void> {
  const environment = loadRuntimeEnvironment();

  const appConfig = loadAppConfig(environment);

  const databaseConfig = loadDatabaseConfig(environment);

  const database = await connectDatabase(databaseConfig);

  console.log("MongoDB connected successfully.");

  const projectCollection = getProjectCollection(database.db);

  const projectRepository = createMongoProjectRepository(projectCollection);

  try {
    const contactCollection = getContactCollection(database.db);
    const projectCollection = getProjectCollection(database.db);

    const contactRepository = createMongoContactRepository(contactCollection);
    const projectRepository = createMongoProjectRepository(projectCollection);

    const readinessCheck = createReadinessCheck(
      () => database.db.command({ ping: 1 }),

      RESILIENCE_CONFIG.readinessTimeoutMs,
    );

    const app = createApp({
      config: appConfig,
      contactRepository,
      projectRepository,

      readinessCheck,

      isShuttingDown: () => shuttingDown,
    });

    const server = createServer(RESILIENCE_CONFIG.http, app);

    await new Promise<void>((resolve, reject) => {
      server.once("error", reject);

      server.listen(appConfig.port, appConfig.host, () => {
        server.removeListener("error", reject);
        resolve();
      });
    });

    console.log(`Server running at http://${appConfig.host}:${appConfig.port}`);

    let shuttingDown = false;

    const shutdown = createGracefulShutdown({
      server,

      closeDatabase: () => database.client.close(),

      markShuttingDown: () => {
        shuttingDown = true;
      },

      timeoutMs: RESILIENCE_CONFIG.shutdownTimeoutMs,
    });

    process.once("SIGINT", () => {
      shutdown("SIGINT");
    });

    process.once("SIGTERM", () => {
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
