import * as chrono from "../src";
import { testSingleCase, testUnexpectedResult } from "./test_util";

test("Test - ISO 8601 week date (YYYY-Www)", () => {
    const refDate = new Date(2026, 8, 21, 12);

    testSingleCase(chrono, "2026-W42", refDate, (result) => {
        expect(result.text).toBe("2026-W42");
        expect(result.start.get("year")).toBe(2026);
        expect(result.start.get("month")).toBe(10);
        expect(result.start.get("day")).toBe(12);
        expect(result.start.get("hour")).toBe(12);
        expect(result.start.get("weekday")).toBe(chrono.Weekday.MONDAY);
        expect(result.start.isCertain("weekday")).toBe(false);

        expect(result.end).not.toBeNull();
        expect(result.end.get("year")).toBe(2026);
        expect(result.end.get("month")).toBe(10);
        expect(result.end.get("day")).toBe(18);
        expect(result.end.get("hour")).toBe(12);
        expect(result.end.get("weekday")).toBe(chrono.Weekday.SUNDAY);
        expect(result.end.isCertain("weekday")).toBe(false);
    });

    testSingleCase(chrono, "2026-W01", refDate, (result) => {
        expect(result.text).toBe("2026-W01");
        expect(result.start).toBeDate(new Date(2025, 11, 29, 12));
        expect(result.end).toBeDate(new Date(2026, 0, 4, 12));
    });

    testSingleCase(chrono, "2020-W53", refDate, (result) => {
        expect(result.text).toBe("2020-W53");
        expect(result.start).toBeDate(new Date(2020, 11, 28, 12));
        expect(result.end).toBeDate(new Date(2021, 0, 3, 12));
    });

    testSingleCase(chrono, "Release planned for 2026-W42.", refDate, (result) => {
        expect(result.index).toBe(20);
        expect(result.text).toBe("2026-W42");
        expect(result.start).toBeDate(new Date(2026, 9, 12, 12));
        expect(result.end).toBeDate(new Date(2026, 9, 18, 12));
    });

    testSingleCase(chrono.strict, "2026-w42", refDate, (result) => {
        expect(result.text).toBe("2026-w42");
        expect(result.start).toBeDate(new Date(2026, 9, 12, 12));
        expect(result.end).toBeDate(new Date(2026, 9, 18, 12));
    });
});

test("Test - ISO 8601 week date with weekday (YYYY-Www-D)", () => {
    const refDate = new Date(2026, 8, 21, 12);

    testSingleCase(chrono, "2026-W42-3", refDate, (result) => {
        expect(result.text).toBe("2026-W42-3");
        expect(result.end).toBeFalsy();
        expect(result.start.get("year")).toBe(2026);
        expect(result.start.get("month")).toBe(10);
        expect(result.start.get("day")).toBe(14);
        expect(result.start.get("weekday")).toBe(chrono.Weekday.WEDNESDAY);
        expect(result.start.isCertain("weekday")).toBe(true);
        expect(result.start).toBeDate(new Date(2026, 9, 14, 12));
    });

    testSingleCase(chrono, "2020-W53-5", refDate, (result) => {
        expect(result.text).toBe("2020-W53-5");
        expect(result.end).toBeFalsy();
        expect(result.start).toBeDate(new Date(2021, 0, 1, 12));
    });

    testSingleCase(chrono, "Meeting on 2026-W42-3 at 14:30", refDate, (result) => {
        expect(result.index).toBe(11);
        expect(result.text).toBe("2026-W42-3 at 14:30");
        expect(result.start).toBeDate(new Date(2026, 9, 14, 14, 30));
    });

    testSingleCase(chrono.de, "Termin in 2026-W42-1", refDate, (result) => {
        expect(result.index).toBe(10);
        expect(result.text).toBe("2026-W42-1");
        expect(result.start).toBeDate(new Date(2026, 9, 12, 12));
    });
});

test("Test - Invalid ISO 8601 week dates", () => {
    const refDate = new Date(2026, 8, 21, 12);

    testUnexpectedResult(chrono, "2025-W53", refDate);
    testUnexpectedResult(chrono, "2026-W00", refDate);
    testUnexpectedResult(chrono, "2026-W54", refDate);
    testUnexpectedResult(chrono, "2026-W42-0", refDate);
    testUnexpectedResult(chrono, "2026-W42-8", refDate);
    testUnexpectedResult(chrono, "2026-W4", refDate);
    testUnexpectedResult(chrono, "2026W42", refDate);
});
