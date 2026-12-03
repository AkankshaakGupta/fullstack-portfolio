import express from "express";
import type { ErrorRequestHandler } from "express";
import { randomUUID } from "node:crypto";
import {
  mkdirSync,
  writeFileSync,
  renameSync,
  rmSync,
} from "node:fs";

import {
  resolve,
  join,
} from "node:path";

const app = express();

const PORT = Number(process.env.PORT ?? 4000);

// =========================
// Middleware
// =========================

app.use(express.json({ limit: "16kb" }));

// =========================
// Contact submission types
// =========================

type ContactSubmission = {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
};

type ContactField = "name" | "email" | "message";

type ContactFieldErrors = Partial<Record<ContactField, string>>;

type ContactValues = {
  name: string;
  email: string;
  message: string;
};

type ContactValidationResult =
  | {
      valid: true;
      values: ContactValues;
    }
  | {
      valid: false;
      message: string;
      errors: ContactFieldErrors;
    };

// Temporary in-memory storage

const CONTACT_STORAGE_DIR = resolve(
  process.cwd(),
  "data",
  "contact-submissions"
);


function saveContactSubmission(
  submission: ContactSubmission
): void {
  // Create storage directory if it does not exist

  mkdirSync(CONTACT_STORAGE_DIR, {
    recursive: true,
  });

  // Generate file paths using the server-owned ID

  const finalPath = join(
    CONTACT_STORAGE_DIR,
    `${submission.id}.json`
  );

  const temporaryPath = join(
    CONTACT_STORAGE_DIR,
    `${submission.id}.tmp`
  );

  // Convert the submission into formatted JSON

  const content = JSON.stringify(
    submission,
    null,
    2
  );

  try {
    // Write to a temporary file first

    writeFileSync(temporaryPath, content, {
      encoding: "utf8",
      flag: "wx",
      mode: 0o600,
    });

    // Move the completed file to its final location

    renameSync(temporaryPath, finalPath);
  } catch (error) {
    // Attempt to clean up an incomplete file

    try {
      rmSync(temporaryPath, {
        force: true,
      });
    } catch {
      console.error(
        "Unable to clean up temporary submission file."
      );
    }

    // Allow the route to handle storage failure

    throw error;
  }
}


// =========================
// Project data
// =========================

const projects = [
  {
    id: 1,
    title: "Multiple Partial Capture",
    description:
      "Built payment capture workflows with frontend validation and REST API integration while preserving existing payment flows.",
    technologies: ["Angular", "TypeScript", "REST APIs"],
    highlights: [
      "Developed a dedicated UI for multiple partial captures.",
      "Integrated API changes and frontend validations.",
      "Preserved the existing full-capture workflow.",
      "Supported controlled rollout using feature flags.",
    ],
  },
  {
    id: 2,
    title: "Runtime Configuration Manager",
    description:
      "Developed configuration management UI and runtime configuration loading features for enterprise applications.",
    technologies: ["React", "TypeScript", "REST APIs"],
    highlights: [
      "Developed configuration management UI features using React.",
      "Worked with environment-specific configuration loading.",
      "Implemented retry and fallback handling.",
    ],
  },
  {
    id: 3,
    title: "Transaction List Optimization",
    description:
      "Improved transaction browsing through search, date-based filtering, and pagination.",
    technologies: ["Angular", "TypeScript", "REST APIs"],
    highlights: [
      "Implemented search and filtering functionality.",
      "Added pagination for large transaction datasets.",
      "Improved loading, empty, and error states.",
    ],
  },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateContactSubmission(body: unknown): ContactValidationResult {
  // Validate request structure

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return {
      valid: false,
      message: "A JSON object is required.",
      errors: {},
    };
  }

  const input = body as Record<string, unknown>;

  const errors: ContactFieldErrors = {};

  // Validate types before normalizing values

  const name = typeof input.name === "string" ? input.name.trim() : null;

  const email = typeof input.email === "string" ? input.email.trim() : null;

  const message =
    typeof input.message === "string" ? input.message.trim() : null;

  // Name validation

  if (name === null) {
    errors.name = "Name must be a string.";
  } else if (name.length === 0) {
    errors.name = "Name is required.";
  } else if (name.length > 100) {
    errors.name = "Name must not exceed 100 characters.";
  }

  // Email validation

  if (email === null) {
    errors.email = "Email must be a string.";
  } else if (email.length === 0) {
    errors.email = "Email is required.";
  } else if (email.length > 254) {
    errors.email = "Email must not exceed 254 characters.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  // Message validation

  if (message === null) {
    errors.message = "Message must be a string.";
  } else if (message.length === 0) {
    errors.message = "Message is required.";
  } else if (message.length < 10) {
    errors.message = "Message must contain at least 10 characters.";
  } else if (message.length > 1000) {
    errors.message = "Message must not exceed 1,000 characters.";
  }

  // Reject invalid submissions

  if (
    name === null ||
    email === null ||
    message === null ||
    Object.keys(errors).length > 0
  ) {
    return {
      valid: false,
      message: "Please correct the highlighted fields.",
      errors,
    };
  }

  // Return normalized and validated values

  return {
    valid: true,
    values: {
      name,
      email,
      message,
    },
  };
}

// =========================
// Health API
// =========================

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "success",
    message: "Akanksha Portfolio API is running",
  });
});

// =========================
// Get all projects
// =========================

app.get("/api/projects", (_req, res) => {
  res.status(200).json(projects);
});

// =========================
// Get project by ID
// =========================

app.get("/api/projects/:id", (req, res) => {
  const rawId = req.params.id;
  const projectId = Number(rawId);

  // Validate the project ID

  if (!/^[1-9]\d*$/.test(rawId) || !Number.isSafeInteger(projectId)) {
    return res.status(400).json({
      message: "Invalid project ID",
    });
  }

  // Find the requested project

  const project = projects.find((item) => item.id === projectId);

  // Handle a missing project

  if (!project) {
    return res.status(404).json({
      message: "Project not found",
    });
  }

  return res.status(200).json(project);
});

// =========================
// Create contact submission
// =========================



app.post("/api/contact", (req, res) => {
  try {
    // Validate and normalize the request

    const validation =
      validateContactSubmission(req.body);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        code: "VALIDATION_ERROR",
        message: validation.message,
        errors: validation.errors,
      });
    }

    const { name, email, message } =
      validation.values;

    // Create a submission resource

    const submission: ContactSubmission = {
      id: randomUUID(),
      name,
      email,
      message,
      createdAt: new Date().toISOString(),
    };

    // Persist the submission

    saveContactSubmission(submission);

    // Return success only after storage succeeds

    return res.status(201).json({
      success: true,
      message: "Your enquiry has been received.",
      submissionId: submission.id,
    });
  } catch {
    console.error("Contact submission failed.");

    return res.status(500).json({
      success: false,
      code: "SERVER_ERROR",
      message:
        "Unable to submit your enquiry. Please try again.",
    });
  }
});



const contactErrorHandler: ErrorRequestHandler = (
  error: unknown,
  _req,
  res,
  next
) => {
  // Delegate if the response has already started

  if (res.headersSent) {
    next(error);
    return;
  }

  const errorDetails =
    typeof error === "object" && error !== null
      ? (error as Record<string, unknown>)
      : {};

  const status = errorDetails.status;

  // Oversized request body

  if (status === 413) {
    res.status(413).json({
      success: false,
      code: "VALIDATION_ERROR",
      message: "Request body is too large.",
      errors: {},
    });

    return;
  }

  // Unsupported charset or encoding

  if (status === 415) {
    res.status(415).json({
      success: false,
      code: "VALIDATION_ERROR",
      message: "Unsupported request format.",
      errors: {},
    });

    return;
  }

  // Malformed JSON or other bad request

  if (status === 400) {
    res.status(400).json({
      success: false,
      code: "VALIDATION_ERROR",
      message:
        errorDetails.type === "entity.parse.failed"
          ? "Invalid JSON request body."
          : "Invalid request body.",
      errors: {},
    });

    return;
  }

  // Unexpected server-side error

  console.error("Contact request processing failed.");

  res.status(500).json({
    success: false,
    code: "SERVER_ERROR",
    message:
      "Unable to submit your enquiry. Please try again.",
  });
};

app.use("/api/contact", contactErrorHandler);

// =========================
// Start server
// =========================

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
