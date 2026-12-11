
import helmet from "helmet";

import type { RequestHandler } from "express";

import type {
  AppConfig,
} from "../config/appConfig.js";

export function createSecurityHeaders(
  mode: AppConfig["mode"]
): RequestHandler {
  const isProduction = mode === "production";

  return helmet({
    contentSecurityPolicy: {
      useDefaults: true,

      directives: {
        frameAncestors: ["'none'"],
        objectSrc: ["'none'"],

        upgradeInsecureRequests: isProduction
          ? []
          : null,
      },
    },

    strictTransportSecurity: isProduction
      ? {
          maxAge: 31536000,
          includeSubDomains: false,
        }
      : false,

    xFrameOptions: {
      action: "deny",
    },

    referrerPolicy: {
      policy: "no-referrer",
    },

    xContentTypeOptions: true,

    crossOriginResourcePolicy: {
      policy: "same-origin",
    },

    xPoweredBy: false,
  });
}
