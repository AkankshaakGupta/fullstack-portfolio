
import {
  vi,
  beforeEach,
  afterEach,
} from "vitest";

// Reusable fictional project data

export const sampleProject = {
  id: 2,
  title: "Runtime Configuration Manager",
  description: "Sample project for automated testing.",
  technologies: ["React", "TypeScript"],
  highlights: ["Runtime configuration loading"],
};


export { jsonResponse } from "./mocks/fetchMock";


// Configure an isolated Fetch mock

export function setupFetchMock() {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    fetchMock.mockReset();

    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  return fetchMock;
}

// Simulate a request that remains pending
// until it receives an abort signal

export function pendingUntilAborted(
  _input: Parameters<typeof fetch>[0],
  init?: RequestInit
): Promise<Response> {
  return new Promise((_resolve, reject) => {
    const signal = init?.signal;

    if (!signal) {
      reject(new Error("AbortSignal is missing."));
      return;
    }

    if (signal.aborted) {
      reject(signal.reason);
      return;
    }

    signal.addEventListener(
      "abort",
      () => reject(signal.reason),
      { once: true }
    );
  });
}
