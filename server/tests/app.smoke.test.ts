
import {
  describe,
  it,
  expect,
  vi,
} from "vitest";

import request from "supertest";

import { createApp } from "../src/app.js";

import type {
  ContactRepository,
} from "../src/repositories/contactRepository.js";

describe("Backend testing environment", () => {
  it("creates independent Express application instances", () => {
    // Arrange and Act

    const firstApp = createApp();

    const secondApp = createApp();

    // Assert

    expect(firstApp).not.toBe(secondApp);
  });

  it("returns HTTP 200 from the health endpoint", async () => {
    // Arrange

    const mockRepository: ContactRepository = {
      save: vi.fn(async () => {
        throw new Error(
          "Storage must not be called by health endpoint."
        );
      }),
    };

    const app = createApp({
      contactRepository: mockRepository,
    });

    // Act

    const response = await request(app)
      .get("/api/health");

    // Assert

    expect(response.status).toBe(200);

    expect(response.headers["content-type"])
      .toContain("application/json");

    expect(mockRepository.save)
      .not.toHaveBeenCalled();
  });
});
