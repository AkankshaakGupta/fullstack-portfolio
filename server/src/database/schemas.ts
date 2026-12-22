import type { Document } from "mongodb";

export const projectValidator: Document = {
  $jsonSchema: {
    bsonType: "object",

    required: ["id", "title", "description", "technologies", "highlights"],

    properties: {
      id: {
        bsonType: ["int", "long", "double"],
        minimum: 1,
        maximum: Number.MAX_SAFE_INTEGER,
        multipleOf: 1,
      },

      title: {
        bsonType: "string",
      },

      description: {
        bsonType: "string",
      },

      technologies: {
        bsonType: "array",
        items: {
          bsonType: "string",
        },
      },

      highlights: {
        bsonType: "array",
        items: {
          bsonType: "string",
        },
      },

      context: {
        bsonType: "string",
      },

      decisions: {
        bsonType: "array",
        items: {
          bsonType: "string",
        },
      },

      nextSteps: {
        bsonType: "array",
        items: {
          bsonType: "string",
        },
      },

      diagram: {
        bsonType: "object",
        required: ["src", "alt"],
        properties: {
          src: { bsonType: "string" },
          alt: { bsonType: "string" },
          caption: { bsonType: "string" },
        },
      },

      impact: {
        bsonType: "array",
        items: {
          bsonType: "string",
        },
      },

      testing: {
        bsonType: "array",
        items: {
          bsonType: "string",
        },
      },

      facts: {
        bsonType: "object",
        required: ["company", "role", "status"],
        properties: {
          company: { bsonType: "string" },
          role: { bsonType: "string" },
          status: { bsonType: "string" },
        },
      },

      problem: {
        bsonType: "string",
      },

      role: {
        bsonType: "string",
      },

      aiUsage: {
        bsonType: "string",
      },

      metrics: {
        bsonType: "array",
        items: {
          bsonType: "object",
          required: ["value", "label"],
          properties: {
            value: { bsonType: "string" },
            label: { bsonType: "string" },
          },
        },
      },

      repositoryUrl: {
        bsonType: "string",
      },

      liveUrl: {
        bsonType: "string",
      },
    },
  },
};

export const contactValidator: Document = {
  $jsonSchema: {
    bsonType: "object",

    required: ["id", "name", "email", "message", "createdAt"],

    properties: {
      id: {
        bsonType: "string",
        minLength: 1,
      },

      name: {
        bsonType: "string",
      },

      email: {
        bsonType: "string",
      },

      message: {
        bsonType: "string",
      },

      createdAt: {
        bsonType: "date",
      },

      idempotencyKey: {
        bsonType: "string",
        minLength: 1,
        maxLength: 128,
      },
    },
  },
};
