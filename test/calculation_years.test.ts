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

test("Test - findYearClosestToRef avoids month overflow when refDate is on day 31 (Jun 30 from Dec 31)", () => {
    const reference = ReferenceWithTimezone.fromDate(new Date(2024, 11, 31, 12));
    expect(findYearClosestToRef(reference, 30, 6)).toBe(2025);
});

test("Test - findYearClosestToRef avoids month overflow when refDate is on day 31 (Sep 29 from Mar 31)", () => {
    const reference = ReferenceWithTimezone.fromDate(new Date(2024, 2, 31, 12));
    expect(findYearClosestToRef(reference, 29, 9)).toBe(2024);
});

test("Test - findYearClosestToRef avoids month overflow when refDate is on day 31 (Apr 29 from Oct 31)", () => {
    const reference = ReferenceWithTimezone.fromDate(new Date(2024, 9, 31, 12));
    expect(findYearClosestToRef(reference, 29, 4)).toBe(2025);
});

test("Test - findYearClosestToRef avoids month overflow when refDate is on day 31 (Nov 29 from May 31)", () => {
    const reference = ReferenceWithTimezone.fromDate(new Date(2024, 4, 31, 12));
    expect(findYearClosestToRef(reference, 29, 11)).toBe(2024);
});
