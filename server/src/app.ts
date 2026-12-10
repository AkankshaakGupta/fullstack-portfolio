
import express from "express";
import type { Express } from "express";
import { appConfig } from "./config/appConfig.js";
import { createContactController } from "./controllers/contactController.js";
import { createProjectController } from "./controllers/projectController.js";
import { contactErrorHandler } from "./middleware/errorHandler.js";
import type { ContactRepository } from "./repositories/contactRepository.js";
import { createFileContactRepository } from "./repositories/contactRepository.js";
import {
  createInMemoryProjectRepository,
} from "./repositories/projectRepository.js";
import type {
  ProjectRepository,
} from "./repositories/projectRepository.js";
import { createContactRouter } from "./routes/contactRoutes.js";
import { createProjectRouter } from "./routes/projectRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import { createContactService } from "./services/contactService.js";
import { createProjectService } from "./services/projectService.js";
import { validateContactSubmission } from "./validators/contactValidator.js";



// Optional application dependencies

export type CreateAppOptions = {
  contactRepository?: ContactRepository;
  projectRepository?: ProjectRepository;
};

// Application factory

export function createApp(
  options: CreateAppOptions = {}
): Express {

  // 1. Create application instance

  const app = express();

  // 2. Register global middleware

  app.use(
    express.json({
      limit: appConfig.jsonBodyLimit,
    })
  );

  // 3. Initialize repository

  const contactRepository =
    options.contactRepository ??
    createFileContactRepository(
      appConfig.contactStorageDir
    );

  // 4. Initialize service

  const contactService = createContactService({
    validate: validateContactSubmission,
    repository: contactRepository,
  });

  const projectRepository =
    options.projectRepository ??
    createInMemoryProjectRepository();

  const projectService =
    createProjectService(projectRepository);

  // 5. Initialize controller

  const handleContact =
    createContactController(contactService);

  const projectController =
    createProjectController(projectService);

  // 6. Register routers

  app.use("/api/health", healthRoutes);

  app.use(
    "/api/projects",
    createProjectRouter(projectService)
  );

  app.use(
    "/api/contact",
    createContactRouter(handleContact)
  );

  // 7. Register error middleware

  app.use("/api/contact", contactErrorHandler);

  // 8. Return configured application

  return app;
}
