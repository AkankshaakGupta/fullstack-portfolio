import express from "express";
import type { Express } from "express";
import { loadAppConfig, type AppConfig } from "./config/appConfig.js";
import { createContactController } from "./controllers/contactController.js";
import { errorHandler } from "./middleware/errorHandler.js";
import type { ContactRepository } from "./repositories/contactRepository.js";
import { createFileContactRepository } from "./repositories/contactRepository.js";
import { createInMemoryProjectRepository } from "./repositories/projectRepository.js";
import type { ProjectRepository } from "./repositories/projectRepository.js";
import { createContactRouter } from "./routes/contactRoutes.js";
import { createProjectRouter } from "./routes/projectRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import { createContactService } from "./services/contactService.js";
import { createProjectService } from "./services/projectService.js";
import { validateContactSubmission } from "./validators/contactValidator.js";
import { createSecurityHeaders } from "./middleware/securityHeaders.js";
import { createCorsPolicy } from "./middleware/corsPolicy.js";
import {
  createProjectRateLimiter,
  createContactRateLimiter,
} from "./middleware/rateLimiters.js";
import { requestContext } from "./middleware/requestContext.js";
import { requestLogger } from "./middleware/requestLogger.js";
import { ReadinessCheck } from "./database/databaseReadiness.js";

export type CreateAppOptions = {
  contactRepository?: ContactRepository;
  projectRepository?: ProjectRepository;
  config?: AppConfig;

  readinessCheck?: ReadinessCheck;

  isShuttingDown?: () => boolean;
};

// Application factory

export function createApp(options: CreateAppOptions = {}): Express {
  const readinessCheck = options.readinessCheck ?? (async () => false);

  const isShuttingDown = options.isShuttingDown ?? (() => false);
  const app = express();

  // 1. Create application instance
  const config = options.config ?? loadAppConfig({});
  app.set(
  "trust proxy",
  config.trustProxyHops === 0
    ? false
    : config.trustProxyHops
);

  app.disable("x-powered-by");
  app.use(createSecurityHeaders(config.mode));
  app.use(requestContext);
  app.use(requestLogger);

  app.use("/api", createCorsPolicy(config.corsAllowedOrigins));

  app.use("/api", (req, res, next) => {
    if (
      !isShuttingDown() ||
      req.path === "/health" ||
      req.path === "/health/ready"
    ) {
      next();
      return;
    }

    res.setHeader("Cache-Control", "no-store");

    if (req.path === "/contact" || req.path.startsWith("/contact/")) {
      res.status(503).json({
        success: false,
        code: "SERVER_ERROR",
        message: "Service temporarily unavailable.",
      });

      return;
    }

    res.status(503).json({
      message: "Service temporarily unavailable.",
    });
  });

  app.use(
    "/api/projects",
    createProjectRateLimiter(config.rateLimits.projects),
  );

  app.use("/api/contact", createContactRateLimiter(config.rateLimits.contact));

  app.use(
    express.json({
      limit: config.jsonBodyLimit,
    }),
  );

  // 3. Initialize repository

  const contactRepository =
    options.contactRepository ??
    createFileContactRepository(config.contactStorageDir);

  // 4. Initialize service

  const contactService = createContactService({
    validate: validateContactSubmission,
    repository: contactRepository,
  });

  const projectRepository =
    options.projectRepository ?? createInMemoryProjectRepository();

  const projectService = createProjectService(projectRepository);

  // 5. Initialize controller

  const handleContact = createContactController(contactService);

  app.get("/api/health/ready", async (_req, res) => {
    res.setHeader("Cache-Control", "no-store");

    let ready = false;

    if (!isShuttingDown()) {
      try {
        ready = await readinessCheck();
      } catch {
        ready = false;
      }
    }

    ready = ready && !isShuttingDown();

    res.status(ready ? 200 : 503).json({
      status: ready ? "ready" : "not_ready",
    });
  });

  // 6. Register routers

  app.use("/api/health", healthRoutes);

  app.use("/api/projects", createProjectRouter(projectService));

  app.use("/api/contact", createContactRouter(handleContact));

  // 7. Register error middleware

  app.use(errorHandler);

  // 8. Return configured application

  return app;
}
