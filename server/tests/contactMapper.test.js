import { describe, it, expect, } from "vitest";
import { toContactDocument } from "../src/database/mappers/contactMapper.js";
const submission = {
    id: "550e8400-e29b-41d4-a716-446655440000",
    name: "Alex Example",
    email: "alex@example.com",
    message: "This is a fictional test enquiry.",
    createdAt: "2026-12-10T07:33:00.000Z",
};
describe("toContactDocument", () => {
    it("preserves the intended submission fields", () => {
        const document = toContactDocument(submission);
        expect(document).toEqual({
            id: submission.id,
            name: submission.name,
            email: submission.email,
            message: submission.message,
            createdAt: new Date(submission.createdAt),
        });
    });
    it("converts the timestamp into a Date", () => {
        const document = toContactDocument(submission);
        expect(document.createdAt).toBeInstanceOf(Date);
        expect(document.createdAt.toISOString())
            .toBe(submission.createdAt);
    });
    it("rejects an invalid timestamp", () => {
        expect(() => toContactDocument({
            ...submission,
            createdAt: "invalid-date",
        })).toThrow("Invalid contact submission timestamp.");
    });
    it("does not mutate the original submission", () => {
        const input = { ...submission };
        toContactDocument(input);
        expect(input).toEqual(submission);
        expect(typeof input.createdAt).toBe("string");
    });
    it("does not persist additional internal fields", () => {
        const input = {
            ...submission,
            internalNote: "Internal information",
        };
        const document = toContactDocument(input);
        expect(document).not.toHaveProperty("internalNote");
        expect(document).not.toHaveProperty("_id");
    });
});
