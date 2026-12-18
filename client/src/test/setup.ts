
import "@testing-library/jest-dom/vitest";

import { cleanup } from "@testing-library/react";

import { afterEach, beforeEach, vi } from "vitest";

// Most tests exercise API loading and failure states,
// so the bundled fallback is off unless a test enables it.
vi.mock("../data/bundledProjects", () => ({
  bundledProjects: [],
}));

const storageItems = new Map<string, string>();

const testLocalStorage: Storage = {
  get length() {
    return storageItems.size;
  },
  clear() {
    storageItems.clear();
  },
  getItem(key) {
    return storageItems.get(key) ?? null;
  },
  key(index) {
    return Array.from(storageItems.keys())[index] ?? null;
  },
  removeItem(key) {
    storageItems.delete(key);
  },
  setItem(key, value) {
    storageItems.set(String(key), String(value));
  },
};

beforeEach(() => {
  storageItems.clear();
  vi.stubGlobal("localStorage", testLocalStorage);

  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(() => false),
    })),
  );
});

afterEach(() => {
  cleanup();

  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});
