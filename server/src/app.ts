
import express from "express";
import type { Express } from "express";
import { appConfig } from "./config/appConfig.js";
import { createContactController } from "./controllers/contactController.js";
import { contactErrorHandler } from "./middleware/errorHandler.js";
import { ContactRepository, createFileContactRepository } from "./repositories/contactRepository.js";
import { createContactRouter } from "./routes/contactRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import { createContactService } from "./services/contactService.js";
import { validateContactSubmission } from "./validators/contactValidator.js";



// Optional application dependencies

export type CreateAppOptions = {
  contactRepository?: ContactRepository;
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

  // 5. Initialize controller

  const handleContact =
    createContactController(contactService);

  // 6. Register routers

  app.use("/api/health", healthRoutes);

  app.use("/api/projects", projectRoutes);

  app.use(
    "/api/contact",
    createContactRouter(handleContact)
  );

  // 7. Register error middleware

  app.use("/api/contact", contactErrorHandler);

  // 8. Return configured application

  return app;
}
