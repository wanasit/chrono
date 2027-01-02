import * as chrono from "../../src";
import { testSingleCase, testUnexpectedResult } from "../test_util";

test("Half past a named hour", () => {
    testSingleCase(chrono, "Meet at half past six.", new Date(2024, 0, 2), (result) => {
        expect(result.index).toBe(8);
        expect(result.text).toBe("half past six");
        expect(result.start).toBeDate(new Date(2024, 0, 2, 6, 30));
        expect(result.start.isCertain("meridiem")).toBe(false);
    });
});

test("Quarter past a named hour", () => {
    testSingleCase(chrono, "quarter past six", new Date(2024, 0, 2), (result) => {
        expect(result.text).toBe("quarter past six");
        expect(result.start).toBeDate(new Date(2024, 0, 2, 6, 15));
    });
});

test("Quarter to a named hour", () => {
    testSingleCase(chrono, "quarter to two", new Date(2024, 0, 2), (result) => {
        expect(result.text).toBe("quarter to two");
        expect(result.start).toBeDate(new Date(2024, 0, 2, 1, 45));
    });
});

test("Numeric minutes past an hour", () => {
    testSingleCase(chrono, "5 past seven", new Date(2024, 0, 2), (result) => {
        expect(result.text).toBe("5 past seven");
        expect(result.start).toBeDate(new Date(2024, 0, 2, 7, 5));
    });
});

test("Quarter to one wraps around the twelve-hour clock", () => {
    testSingleCase(chrono, "a quarter to one", new Date(2024, 0, 2), (result) => {
        expect(result.text).toBe("a quarter to one");
        expect(result.start).toBeDate(new Date(2024, 0, 2, 12, 45));
    });
});

test("A relative clock time merges with a date", () => {
    testSingleCase(chrono, "tomorrow at half past 7 PM", new Date(2024, 0, 2), (result) => {
        expect(result.text).toBe("tomorrow at half past 7 PM");
        expect(result.start).toBeDate(new Date(2024, 0, 3, 19, 30));
        expect(result.start.isCertain("meridiem")).toBe(true);
    });
});

test("Quarter to noon is still in the morning", () => {
    testSingleCase(chrono, "quarter to 12 pm", new Date(2024, 0, 2), (result) => {
        expect(result.text).toBe("quarter to 12 pm");
        expect(result.start).toBeDate(new Date(2024, 0, 2, 11, 45));
        expect(result.start.get("meridiem")).toBe(chrono.Meridiem.AM);
    });
});

test("Do not parse invalid minute counts", () => {
    testUnexpectedResult(chrono, "65 past seven", new Date(2024, 0, 2));
});

test("Do not read a numeric range as minutes to an hour", () => {
    testSingleCase(chrono, "3 to 5", new Date(2024, 0, 2), (result) => {
        expect(result.text).toBe("3 to 5");
        expect(result.start.get("hour")).toBe(3);
        expect(result.end.get("hour")).toBe(5);
    });
});

test("Relative clock phrases are casual only", () => {
    testUnexpectedResult(chrono.strict, "half past six", new Date(2024, 0, 2));
});

test("A quarter to midnight is still in the evening", () => {
    testSingleCase(chrono, "quarter to twelve a.m.", new Date(2024, 0, 2), (result) => {
        expect(result.text).toBe("quarter to twelve a.m.");
        expect(result.start).toBeDate(new Date(2024, 0, 2, 23, 45));
        expect(result.start.get("meridiem")).toBe(chrono.Meridiem.PM);
    });
});

test("Spelled-out minutes past a numeric hour", () => {
    testSingleCase(chrono, "Five past 10", new Date(2024, 0, 2), (result) => {
        expect(result.text).toBe("Five past 10");
        expect(result.start).toBeDate(new Date(2024, 0, 2, 10, 5));
    });
});

test("Read all the minutes in a hyphenated number", () => {
    testSingleCase(chrono, "Meet twenty-five past six.", new Date(2024, 0, 2), (result) => {
        expect(result.index).toBe(5);
        expect(result.text).toBe("twenty-five past six");
        expect(result.start).toBeDate(new Date(2024, 0, 2, 6, 25));
    });
});

test("Read all the minutes in a spaced number", () => {
    testSingleCase(chrono, "twenty five past six", new Date(2024, 0, 2), (result) => {
        expect(result.text).toBe("twenty five past six");
        expect(result.start).toBeDate(new Date(2024, 0, 2, 6, 25));
    });
});

test("Use an afternoon qualifier as part of the clock time", () => {
    testSingleCase(chrono, "half past four in the afternoon", new Date(2024, 0, 2), (result) => {
        expect(result.text).toBe("half past four in the afternoon");
        expect(result.start).toBeDate(new Date(2024, 0, 2, 16, 30));
        expect(result.start.isCertain("meridiem")).toBe(true);
    });
});

test("Use a morning qualifier before counting backwards", () => {
    testSingleCase(chrono, "quarter to one in the morning", new Date(2024, 0, 2), (result) => {
        expect(result.text).toBe("quarter to one in the morning");
        expect(result.start).toBeDate(new Date(2024, 0, 2, 0, 45));
    });
});

test("Late hours at night use PM", () => {
    testSingleCase(chrono, "quarter past ten at night", new Date(2024, 0, 2), (result) => {
        expect(result.text).toBe("quarter past ten at night");
        expect(result.start).toBeDate(new Date(2024, 0, 2, 22, 15));
    });
});

test("Early hours at night use AM", () => {
    testSingleCase(chrono, "half past two at night", new Date(2024, 0, 2), (result) => {
        expect(result.text).toBe("half past two at night");
        expect(result.start).toBeDate(new Date(2024, 0, 2, 2, 30));
    });
});

test("Ignore out-of-range compound minutes instead of matching their last word", () => {
    testUnexpectedResult(chrono, "sixty-five past six", new Date(2024, 0, 2));
});

test("A compound minute count merges with a date and an evening qualifier", () => {
    testSingleCase(chrono, "tomorrow at twenty-five past six in the evening", new Date(2024, 0, 2), (result) => {
        expect(result.text).toBe("tomorrow at twenty-five past six in the evening");
        expect(result.start).toBeDate(new Date(2024, 0, 3, 18, 25));
    });
});

test("Do not turn a spelled-out range into a clock time", () => {
    testUnexpectedResult(chrono, "twenty-five to thirty", new Date(2024, 0, 2));
});

test("Read fifteen minutes past the hour", () => {
    testSingleCase(chrono, "fifteen past seven", new Date(2024, 0, 2), (result) => {
        expect(result.text).toBe("fifteen past seven");
        expect(result.start).toBeDate(new Date(2024, 0, 2, 7, 15));
    });
});

test("Read seventeen minutes past the hour", () => {
    testSingleCase(chrono, "seventeen past three", new Date(2024, 0, 2), (result) => {
        expect(result.text).toBe("seventeen past three");
        expect(result.start).toBeDate(new Date(2024, 0, 2, 3, 17));
    });
});

test("Quarter past noon includes the minutes", () => {
    testSingleCase(chrono, "Meet quarter past noon.", new Date(2024, 0, 2), (result) => {
        expect(result.index).toBe(5);
        expect(result.text).toBe("quarter past noon");
        expect(result.start).toBeDate(new Date(2024, 0, 2, 12, 15));
        expect(result.start.get("meridiem")).toBe(chrono.Meridiem.PM);
    });
});

test("Half past midnight follows the same day rollover as midnight", () => {
    testSingleCase(chrono, "half past midnight", new Date(2024, 0, 2, 19), (result) => {
        expect(result.text).toBe("half past midnight");
        expect(result.start).toBeDate(new Date(2024, 0, 3, 0, 30));
    });
});

test("Quarter to midnight is still on the preceding evening", () => {
    testSingleCase(chrono, "quarter to midnight", new Date(2024, 0, 2, 19), (result) => {
        expect(result.text).toBe("quarter to midnight");
        expect(result.start).toBeDate(new Date(2024, 0, 2, 23, 45));
    });
});

test("Leave an explicit clock time intact after a number and past", () => {
    testSingleCase(chrono, "21 past 8:30", new Date(2024, 0, 2), (result) => {
        expect(result.index).toBe(8);
        expect(result.text).toBe("8:30");
        expect(result.start).toBeDate(new Date(2024, 0, 2, 8, 30));
    });
});

test("Minute words above twelve cannot become hour words", () => {
    testUnexpectedResult(chrono, "half past nineteen", new Date(2024, 0, 2));
});

test("Quarter to midday is before noon", () => {
    testSingleCase(chrono, "quarter to midday", new Date(2024, 0, 2), (result) => {
        expect(result.text).toBe("quarter to midday");
        expect(result.start).toBeDate(new Date(2024, 0, 2, 11, 45));
    });
});

test("A full-width clock separator also keeps the explicit time intact", () => {
    testSingleCase(chrono, "21 past 8：20", new Date(2024, 0, 2), (result) => {
        expect(result.index).toBe(8);
        expect(result.text).toBe("8：20");
        expect(result.start).toBeDate(new Date(2024, 0, 2, 8, 20));
    });
});

test("Keep a quarter followed by a calendar date as a range", () => {
    testSingleCase(chrono, "this quarter to 12 March", new Date(2024, 0, 2), (result) => {
        expect(result.text).toBe("this quarter to 12 March");
        expect(result.end).toBeDate(new Date(2024, 2, 12, 12));
    });
});

test("Do not take the day of the month as a relative hour", () => {
    testSingleCase(chrono, "half past 7 march", new Date(2024, 0, 2), (result) => {
        expect(result.index).toBe(10);
        expect(result.text).toBe("7 march");
        expect(result.start).toBeDate(new Date(2024, 2, 7, 12));
    });
});

test("Do not take the thousands in a count as an hour", () => {
    testUnexpectedResult(chrono, "cut the team by a quarter to 5,000", new Date(2024, 0, 2));
});

test("Keep a percentage separate from a following date", () => {
    testSingleCase(chrono, "rates rose a quarter to 5% today", new Date(2024, 0, 2), (result) => {
        expect(result.index).toBe(27);
        expect(result.text).toBe("today");
        expect(result.start).toBeDate(new Date(2024, 0, 2));
    });
});

test("Leave a slash-separated date intact after a relative clock prefix", () => {
    testSingleCase(chrono, "half past 5/10/2024", new Date(2024, 0, 2), (result) => {
        expect(result.index).toBe(10);
        expect(result.text).toBe("5/10/2024");
        expect(result.start).toBeDate(new Date(2024, 4, 10, 12));
    });
});

test("A named relative hour can precede a separate day and month", () => {
    testSingleCase(chrono, "half past eight 5 May", new Date(2024, 0, 2), (result) => {
        expect(result.text).toBe("half past eight 5 May");
        expect(result.start).toBeDate(new Date(2024, 4, 5, 8, 30));
    });
});

test("A comma can separate a relative clock time from a date", () => {
    testSingleCase(chrono, "quarter to 5, 6 May", new Date(2024, 0, 2), (result) => {
        expect(result.text).toBe("quarter to 5, 6 May");
        expect(result.start).toBeDate(new Date(2024, 4, 6, 4, 45));
    });
});

test("A named hour can come immediately before a month-first date", () => {
    testSingleCase(chrono, "half past eight May 5", new Date(2024, 0, 2), (result) => {
        expect(result.text).toBe("half past eight May 5");
        expect(result.start).toBeDate(new Date(2024, 4, 5, 8, 30));
    });
});
