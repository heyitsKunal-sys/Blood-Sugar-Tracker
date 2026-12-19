import { describe, it, expect } from "vitest";
import { getDateRange } from "../utils/getDateRange.js";

describe("Report Date Range", () => {

    it("calculates daily report", () => {
        const result = getDateRange(
            "2026-10-15",
            "daily"
        );

        expect(result).toEqual({
            startDate: "2026-10-15",
            endDate: "2026-10-15"
        });
    });

    it("calculates month to date report", () => {
        const result = getDateRange(
            "2026-10-15",
            "mtd"
        );

        expect(result).toEqual({
            startDate: "2026-10-01",
            endDate: "2026-10-15"
        });
    });

    it("calculates previous month report", () => {
        const result = getDateRange(
            "2026-10-15",
            "monthly"
        );

        expect(result).toEqual({
            startDate: "2026-09-01",
            endDate: "2026-09-30"
        });
    });

    it("handles January to December transition", () => {
        const result = getDateRange(
            "2026-01-15",
            "monthly"
        );

        expect(result).toEqual({
            startDate: "2025-12-01",
            endDate: "2025-12-31"
        });
    });

    it("handles leap year February", () => {
        const result = getDateRange(
            "2024-03-10",
            "monthly"
        );

        expect(result).toEqual({
            startDate: "2024-02-01",
            endDate: "2024-02-29"
        });
    });

    it("handles normal February", () => {
        const result = getDateRange(
            "2026-03-10",
            "monthly"
        );

        expect(result).toEqual({
            startDate: "2026-02-01",
            endDate: "2026-02-28"
        });
    });

});