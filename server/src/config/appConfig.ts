
import { resolve } from "node:path";

export const appConfig = {
  port: Number(process.env.PORT ?? 4000),

  host: "127.0.0.1",

  jsonBodyLimit: "16kb",

  contactStorageDir: resolve(
    process.cwd(),
    "data",
    "contact-submissions"
  ),
} as const;
