import { describe, it, expect } from "vitest";
import { validateReading } from "../utils/validateReading.js";

describe("Glucose Reading Validation", () => {

    it("accepts a valid reading", () => {
        const result = validateReading(
            "2026-01-10",
            "morning",
            120
        );

        expect(result).toBeNull();
    });

    it("rejects missing value", () => {
        const result = validateReading(
            "2026-01-10",
            "morning",
            ""
        );

        expect(result).toBe("Please enter a glucose value.");
    });

    it("rejects values below 40", () => {
        const result = validateReading(
            "2026-01-10",
            "morning",
            39
        );

        expect(result).not.toBeNull();
    });

    it("rejects values above 600", () => {
        const result = validateReading(
            "2026-01-10",
            "morning",
            601
        );

        expect(result).not.toBeNull();
    });

    it("accepts minimum value 40", () => {
        const result = validateReading(
            "2026-01-10",
            "morning",
            40
        );

        expect(result).toBeNull();
    });

    it("accepts maximum value 600", () => {
        const result = validateReading(
            "2026-01-10",
            "morning",
            600
        );

        expect(result).toBeNull();
    });

    it("rejects decimal values", () => {
        const result = validateReading(
            "2026-01-10",
            "morning",
            120.5
        );

        expect(result).not.toBeNull();
    });

    it("rejects invalid time slot", () => {
        const result = validateReading(
            "2026-01-10",
            "evening",
            120
        );

        expect(result).not.toBeNull();
    });

    it("rejects future dates", () => {
        const result = validateReading(
            "2099-01-01",
            "morning",
            120
        );

        expect(result).toBe("Date cannot be in the future.");
    });

    it("rejects invalid calendar dates", () => {
        const result = validateReading(
            "2026-02-31",
            "morning",
            120
        );

        expect(result).not.toBeNull();
    });

    it("rejects string glucose values", () => {
        const result = validateReading(
            "2026-01-10",
            "morning",
            "120"
        );

        expect(result).not.toBeNull();
    });

});