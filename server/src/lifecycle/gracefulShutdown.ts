import type { Server } from "node:http";

type ShutdownOptions = {
  server: Server;
  closeDatabase: () => Promise<void>;
  markShuttingDown: () => void;
  timeoutMs: number;

  terminate?: (code: number) => void;
  setExitCode?: (code: number) => void;
};

export function createGracefulShutdown(options: ShutdownOptions) {
  const terminate = options.terminate ?? ((code: number) => process.exit(code));

  const setExitCode =
    options.setExitCode ??
    ((code: number) => {
      process.exitCode = code;
    });

  let started = false;

  return (signal: string): void => {
    if (started) {
      return;
    }

    started = true;

    options.markShuttingDown();

    console.info("Application shutting down.", {
      signal,
    });

    const deadline = setTimeout(() => {
      console.error("Application shutdown deadline exceeded.");

      options.server.closeAllConnections();

      terminate(1);
    }, options.timeoutMs);

    options.server.close((serverError) => {
      void (async () => {
        try {
          await options.closeDatabase();

          if (serverError) {
            setExitCode(1);

            console.error("HTTP shutdown failed.");
          } else {
            console.info("Application shutdown completed.");
          }
        } catch {
          console.error("Database shutdown failed.");

          setExitCode(1);
        } finally {
          clearTimeout(deadline);
        }
      })();
    });

    options.server.closeIdleConnections();
  };
}
