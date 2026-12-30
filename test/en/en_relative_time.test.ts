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
