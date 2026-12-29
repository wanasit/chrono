import { findYearClosestToRef } from "../src/calculation/years";
import { ReferenceWithTimezone } from "../src/results";

test("Test - findYearClosestToRef uses the reference timezone calendar", () => {
    const local = new Date(2021, 7, 16, 22);
    // The reference timezone is 3 hours ahead of the system timezone (Aug 17, 01:00).
    const reference = ReferenceWithTimezone.fromInput({
        instant: local,
        timezone: -local.getTimezoneOffset() + 180,
    });
    expect(findYearClosestToRef(reference, 15, 2)).toBe(2022);
});

test("Test - findYearClosestToRef uses the system timezone when no reference timezone is set", () => {
    const local = new Date(2021, 7, 16, 22);
    const reference = ReferenceWithTimezone.fromDate(local);
    expect(findYearClosestToRef(reference, 15, 2)).toBe(2021);
});
