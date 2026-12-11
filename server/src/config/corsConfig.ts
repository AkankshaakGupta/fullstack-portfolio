
export function parseAllowedOrigins(
  raw: string | undefined,
  mode: "development" | "test" | "production"
): readonly string[] {
  if (raw === undefined) {
    return mode === "development"
      ? [
          "http://localhost:5173",
          "http://127.0.0.1:5173",
        ]
      : [];
  }

  if (raw.trim() === "") {
    return [];
  }

  const origins = raw
    .split(",")
    .map((value) => value.trim());

  for (const origin of origins) {
    let url: URL;

    try {
      url = new URL(origin);
    } catch {
      throw new Error(
        "Invalid CORS_ALLOWED_ORIGINS entry."
      );
    }

    const validProtocol =
      url.protocol === "http:" ||
      url.protocol === "https:";

    if (
      !validProtocol ||
      origin !== url.origin
    ) {
      throw new Error(
        "CORS entries must be exact HTTP(S) origins."
      );
    }

    if (
      mode === "production" &&
      url.protocol !== "https:"
    ) {
      throw new Error(
        "Production CORS origins must use HTTPS."
      );
    }
  }

  return [...new Set(origins)];
}