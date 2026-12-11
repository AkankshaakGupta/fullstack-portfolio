
export type DatabaseConfig = Readonly<{
  uri: string;
  databaseName: string;
  serverSelectionTimeoutMS: number;
  maxPoolSize: number;
}>;

export function loadDatabaseConfig(
  env: NodeJS.ProcessEnv = process.env
): DatabaseConfig {
  const uri = env.MONGODB_URI?.trim();

  const databaseName =
    env.MONGODB_DATABASE?.trim();

  if (!uri) {
    throw new Error("MONGODB_URI is required.");
  }

  if (!databaseName) {
    throw new Error(
      "MONGODB_DATABASE is required."
    );
  }

  if (
    !uri.startsWith("mongodb://") &&
    !uri.startsWith("mongodb+srv://")
  ) {
    throw new Error("Invalid MongoDB URI scheme.");
  }

  // Application-specific database naming policy.
  if (!/^[a-zA-Z0-9_-]+$/.test(databaseName)) {
    throw new Error(
      "Invalid MongoDB database name."
    );
  }

  return {
    uri,
    databaseName,
    serverSelectionTimeoutMS: 5000,
    maxPoolSize: 10,
  };
}
