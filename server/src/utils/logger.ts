
export type LogLevel =
  | "info"
  | "warn"
  | "error";

export type LogEvent =
  | "request_completed"
  | "request_aborted"
  | "request_failed";

export type LogContext = Readonly<{
  requestId: string;
  method?: string;
  endpoint?: string;
  statusCode?: number;
  durationMs?: number;
  errorCode?: string;
}>;

export function logEvent(
  level: LogLevel,
  event: LogEvent,
  context: LogContext
): void {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    event,

    requestId: context.requestId,
    method: context.method,
    endpoint: context.endpoint,
    statusCode: context.statusCode,
    durationMs: context.durationMs,
    errorCode: context.errorCode,
  };

  const output = JSON.stringify(entry);

  switch (level) {
    case "info":
      console.info(output);
      break;

    case "warn":
      console.warn(output);
      break;

    case "error":
      console.error(output);
      break;
  }
}
