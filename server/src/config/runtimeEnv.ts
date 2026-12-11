
import {
  existsSync,
  readFileSync,
} from "node:fs";

import { resolve } from "node:path";
import { parseEnv } from "node:util";

export function loadRuntimeEnvironment(
  environment: NodeJS.ProcessEnv = process.env,
  cwd: string = process.cwd()
): NodeJS.ProcessEnv {
  const mode =
    environment.NODE_ENV ?? "development";

  if (
    mode !== "development" &&
    mode !== "test" &&
    mode !== "production"
  ) {
    throw new Error("Invalid NODE_ENV.");
  }

  if (mode !== "development") {
    return { ...environment, NODE_ENV: mode };
  }

  const envPath = resolve(cwd, ".env");

  const fileEnvironment = existsSync(envPath)
    ? parseEnv(readFileSync(envPath, "utf8"))
    : {};

  return {
    ...fileEnvironment,
    ...environment,
    NODE_ENV: mode,
  };
}
