
import {
  describe,
  it,
  expect,
  vi,
} from "vitest";

import request from "supertest";

import { createApp } from "../src/app.js";
import { loadAppConfig } from "../src/config/appConfig.js";

import type {
  ContactRepository,
} from "../src/repositories/contactRepository.js";

import type {
  ProjectRepository,
} from "../src/repositories/projectRepository.js";

const validContact = {
  name: "Alex Example",
  email: "alex@example.com",
  message: "This is a fictional test enquiry.",
};

function createFixture() {
  const save = vi
    .fn<ContactRepository["save"]>()
    .mockImplementation(async (submission) => ({
      submissionId: submission.id,
      replayed: false,
    }));

  const findById = vi
    .fn<ProjectRepository["findById"]>()
    .mockResolvedValue(null);

  const findAll = vi
    .fn<ProjectRepository["findAll"]>()
    .mockResolvedValue([]);

  const findPage =
    vi.fn<ProjectRepository["findPage"]>()
      .mockResolvedValue({ items: [], total: 0 });

  const app = createApp({
    config: loadAppConfig({
      NODE_ENV: "test",
    }),

    contactRepository: { save },

    projectRepository: {
      findAll,
      findById,
      findPage,
    },
  });

  return { app, save, findById };
}

describe("Contact input security", () => {
  it("rejects unexpected request fields", async () => {
    const { app, save } = createFixture();

    const response = await request(app)
      .post("/api/contact")
      .send({
        ...validContact,
        status: "new",
      });

    expect(response.status).toBe(400);
    expect(save).not.toHaveBeenCalled();
  });

  it("rejects client-supplied identifiers", async () => {
    const { app, save } = createFixture();

    const response = await request(app)
      .post("/api/contact")
      .send({
        ...validContact,
        id: "client-generated-id",
      });

    expect(response.status).toBe(400);
    expect(save).not.toHaveBeenCalled();
  });

  it("rejects non-string email values", async () => {
    const { app, save } = createFixture();

    const response = await request(app)
      .post("/api/contact")
      .send({
        ...validContact,
        email: {
          value: "alex@example.com",
        },
      });

    expect(response.status).toBe(400);
    expect(save).not.toHaveBeenCalled();
  });

  it("rejects arrays as contact requests", async () => {
    const { app, save } = createFixture();

    const response = await request(app)
      .post("/api/contact")
      .send([validContact]);

    expect(response.status).toBe(400);
    expect(save).not.toHaveBeenCalled();
  });

  it("preserves valid Unicode and punctuation", async () => {
    const { app, save } = createFixture();

    const values = {
      ...validContact,
      name: "Renée O'Connor",
    };

    const response = await request(app)
      .post("/api/contact")
      .send(values);

    expect(response.status).toBe(201);

    expect(save).toHaveBeenCalledWith(
      expect.objectContaining(values)
    );
  });

  it("generates persistence metadata on the server", async () => {
    const { app, save } = createFixture();

    const response = await request(app)
      .post("/api/contact")
      .send(validContact);

    expect(response.status).toBe(201);

    expect(save).toHaveBeenCalledTimes(1);

    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({
        ...validContact,
        id: response.body.submissionId,
        createdAt: expect.any(String),
      })
    );
  });
});

describe("Project identifier security", () => {
  it.each([
    "abc",
    "-1",
    "0",
    "2.5",
    "1e2",
    "0x10",
    "9007199254740992",
  ])(
    "rejects invalid project ID %s before querying",
    async (id) => {
      const { app, findById } = createFixture();

      const response = await request(app)
        .get(`/api/projects/${id}`);

      expect(response.status).toBe(400);
      expect(findById).not.toHaveBeenCalled();
    }
  );

  it("passes a validated number to the repository", async () => {
    const { app, findById } = createFixture();

    const response = await request(app)
      .get("/api/projects/2");

    expect(response.status).toBe(404);
    expect(findById).toHaveBeenCalledTimes(1);
    expect(findById).toHaveBeenCalledWith(2);
  });
});