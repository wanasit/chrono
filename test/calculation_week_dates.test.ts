import { toParsingComponents, weekDateFromReference } from "../src/calculation/weekDates";
import { ReferenceWithTimezone } from "../src/results";
import { Weekday } from "../src/types";

test("Test - weekDateFromReference for standard dates", () => {
    expect(weekDateFromReference(new Date(2026, 9, 12, 12))).toEqual({ year: 2026, week: 42, weekday: 1 });
    expect(weekDateFromReference(new Date(2026, 9, 14, 12))).toEqual({ year: 2026, week: 42, weekday: 3 });
    expect(weekDateFromReference(new Date(2026, 9, 18, 12))).toEqual({ year: 2026, week: 42, weekday: 7 });
});

test("Test - weekDateFromReference across ISO year boundaries", () => {
    // Mon Dec 29, 2025 is the start of ISO week 2026-W01
    expect(weekDateFromReference(new Date(2025, 11, 29, 12))).toEqual({ year: 2026, week: 1, weekday: 1 });
    // Sun Jan 4, 2026 is the end of ISO week 2026-W01
    expect(weekDateFromReference(new Date(2026, 0, 4, 12))).toEqual({ year: 2026, week: 1, weekday: 7 });
    // Fri Jan 1, 2021 belongs to ISO week 2020-W53
    expect(weekDateFromReference(new Date(2021, 0, 1, 12))).toEqual({ year: 2020, week: 53, weekday: 5 });
});

test("Test - weekDateFromReference respects ReferenceWithTimezone", () => {
    // Local time is Sun Oct 18, 2026 22:00; +3 hours ahead is Mon Oct 19, 2026 01:00 (2026-W43-1)
    const local = new Date(2026, 9, 18, 22);
    const reference = ReferenceWithTimezone.fromInput({
        instant: local,
        timezone: -local.getTimezoneOffset() + 180,
    });
    expect(weekDateFromReference(reference)).toEqual({ year: 2026, week: 43, weekday: 1 });
});

test("Test - toParsingComponents with explicit weekday", () => {
    const components = toParsingComponents({ year: 2026, week: 42, weekday: 3 });
    expect(components).not.toBeNull();
    expect(components.get("year")).toBe(2026);
    expect(components.get("month")).toBe(10);
    expect(components.get("day")).toBe(14);
    expect(components.get("weekday")).toBe(Weekday.WEDNESDAY);
    expect(components.isCertain("year")).toBe(true);
    expect(components.isCertain("month")).toBe(true);
    expect(components.isCertain("day")).toBe(true);
    expect(components.isCertain("weekday")).toBe(true);
    expect(components.isCertain("hour")).toBe(false);
    expect(components.get("hour")).toBe(12);
});

test("Test - toParsingComponents without weekday defaults to Monday (implied)", () => {
    const components = toParsingComponents({ year: 2026, week: 1 });
    expect(components).not.toBeNull();
    expect(components.get("year")).toBe(2025);
    expect(components.get("month")).toBe(12);
    expect(components.get("day")).toBe(29);
    expect(components.get("weekday")).toBe(Weekday.MONDAY);
    expect(components.isCertain("weekday")).toBe(false);
});

test("Test - toParsingComponents returns null for invalid week dates", () => {
    // 2025 has only 52 ISO weeks
    expect(toParsingComponents({ year: 2025, week: 53 })).toBeNull();
    expect(toParsingComponents({ year: 2026, week: 0 })).toBeNull();
    expect(toParsingComponents({ year: 2026, week: 54 })).toBeNull();
    expect(toParsingComponents({ year: 2026, week: 42, weekday: 0 })).toBeNull();
    expect(toParsingComponents({ year: 2026, week: 42, weekday: 8 })).toBeNull();
});
