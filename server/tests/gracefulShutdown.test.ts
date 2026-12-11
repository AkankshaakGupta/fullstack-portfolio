
import {
  beforeEach,
  afterEach,
  describe,
  it,
  expect,
  vi,
} from "vitest";

import { createServer } from "node:http";

import {
  createGracefulShutdown,
} from "../src/lifecycle/gracefulShutdown.js";

function createFixture() {
  const server = createServer();

  let onClosed:
    ((error?: Error) => void) | undefined;

  const closeServer = vi
    .spyOn(server, "close")
    .mockImplementation((callback) => {
      onClosed = callback;
      return server;
    });

  const closeIdleConnections = vi
    .spyOn(server, "closeIdleConnections")
    .mockImplementation(() => {});

  const closeAllConnections = vi
    .spyOn(server, "closeAllConnections")
    .mockImplementation(() => {});

  const closeDatabase = vi.fn(
    async (): Promise<void> => {}
  );

  const markShuttingDown = vi.fn();

  const terminate = vi.fn();

  const setExitCode = vi.fn();

  const shutdown = createGracefulShutdown({
    server,
    closeDatabase,
    markShuttingDown,
    timeoutMs: 15_000,
    terminate,
    setExitCode,
  });

  function finishHttpShutdown(error?: Error) {
    if (!onClosed) {
      throw new Error(
        "HTTP shutdown has not started."
      );
    }

    onClosed(error);
  }

  return {
    shutdown,
    closeServer,
    closeIdleConnections,
    closeAllConnections,
    closeDatabase,
    markShuttingDown,
    terminate,
    setExitCode,
    finishHttpShutdown,
  };
}

describe("Graceful application shutdown", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("marks the application unavailable before closing HTTP",
    () => {
      const fixture = createFixture();

      fixture.shutdown("SIGTERM");

      expect(
        fixture.markShuttingDown
      ).toHaveBeenCalledTimes(1);

      expect(
        fixture.closeServer
      ).toHaveBeenCalledTimes(1);

      expect(
        fixture.markShuttingDown.mock
          .invocationCallOrder[0]
      ).toBeLessThan(
        fixture.closeServer.mock
          .invocationCallOrder[0]
      );

      expect(
        fixture.closeDatabase
      ).not.toHaveBeenCalled();
    }
  );

  it("closes MongoDB after HTTP draining completes",
    async () => {
      const fixture = createFixture();

      fixture.shutdown("SIGTERM");

      expect(
        fixture.closeDatabase
      ).not.toHaveBeenCalled();

      fixture.finishHttpShutdown();

      await vi.advanceTimersByTimeAsync(0);

      expect(
        fixture.closeDatabase
      ).toHaveBeenCalledTimes(1);

      await vi.advanceTimersByTimeAsync(15_000);

      expect(
        fixture.terminate
      ).not.toHaveBeenCalled();
    }
  );

  it("ignores repeated shutdown calls", () => {
    const fixture = createFixture();

    fixture.shutdown("SIGINT");
    fixture.shutdown("SIGTERM");

    expect(
      fixture.markShuttingDown
    ).toHaveBeenCalledTimes(1);

    expect(
      fixture.closeServer
    ).toHaveBeenCalledTimes(1);
  });

  it("forces termination when the deadline expires",
    async () => {
      const fixture = createFixture();

      fixture.shutdown("SIGTERM");

      await vi.advanceTimersByTimeAsync(14_999);

      expect(
        fixture.terminate
      ).not.toHaveBeenCalled();

      await vi.advanceTimersByTimeAsync(1);

      expect(
        fixture.closeAllConnections
      ).toHaveBeenCalledTimes(1);

      expect(
        fixture.terminate
      ).toHaveBeenCalledWith(1);
    }
  );

  it("records unsuccessful database cleanup",
    async () => {
      const fixture = createFixture();

      fixture.closeDatabase.mockRejectedValue(
        new Error("Fictional cleanup failure")
      );

      fixture.shutdown("SIGTERM");

      fixture.finishHttpShutdown();

      await vi.advanceTimersByTimeAsync(0);

      expect(
        fixture.setExitCode
      ).toHaveBeenCalledWith(1);

      expect(
        fixture.terminate
      ).not.toHaveBeenCalled();
    }
  );

  it("records HTTP shutdown failure",
    async () => {
      const fixture = createFixture();

      fixture.shutdown("SIGTERM");

      fixture.finishHttpShutdown(
        new Error("Fictional HTTP close failure")
      );

      await vi.advanceTimersByTimeAsync(0);

      expect(
        fixture.closeDatabase
      ).toHaveBeenCalledTimes(1);

      expect(
        fixture.setExitCode
      ).toHaveBeenCalledWith(1);
    }
  );
});