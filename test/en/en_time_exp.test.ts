import * as chrono from "../../src";
import { testSingleCase, testUnexpectedResult } from "../test_util";
import { Meridiem } from "../../src";

describe.each([
    ["casual", chrono.casual],
    ["strict", chrono.strict],
])("Time-expression fractional seconds (%s)", (_, parser) => {
    test("converts fractional seconds at the end of a range", () => {
        const text = "12:34:56.123 - 13:45:57.57";
        testSingleCase(parser, text, new Date(2024, 7, 7, 10), (result) => {
            expect(result.text).toBe(text);
            expect(result.start.get("millisecond")).toBe(123);
            expect(result.end.get("millisecond")).toBe(570);
            expect(result.end.date().getTime()).toBe(new Date(2024, 7, 7, 13, 45, 57, 570).getTime());
        });
    });

    test.each([
        ["0", 0],
        ["001", 1],
        ["123", 123],
        ["999", 999],
        ["1", 100],
        ["01", 10],
        ["57", 570],
        ["1234", 123],
        ["9999", 999],
        ["0001", 0],
        ["12345", 123],
        ["123456", 123],
    ])("converts .%s to %i milliseconds", (fraction, millisecond) => {
        const start = `12:34:56.${fraction}`;
        const end = `13:45:57.${fraction}`;
        for (const text of [start, `${start} - ${end}`]) {
            const prefix = "Recorded: ";
            testSingleCase(parser, `${prefix}${text}.`, new Date(2024, 7, 7, 10), (result) => {
                expect(result.index).toBe(prefix.length);
                expect(result.text).toBe(text);
                expect(result.start.get("millisecond")).toBe(millisecond);
                expect(result.start.isCertain("millisecond")).toBe(true);
                expect(result.start.date().getTime()).toBe(new Date(2024, 7, 7, 12, 34, 56, millisecond).getTime());
                if (text !== start) {
                    expect(result.end.get("millisecond")).toBe(millisecond);
                    expect(result.end.isCertain("millisecond")).toBe(true);
                    expect(result.end.date().getTime()).toBe(new Date(2024, 7, 7, 13, 45, 57, millisecond).getTime());
                }
            });
        }
    });
});

test("Test - Parsing text offset", function () {
    testSingleCase(chrono, "  11 AM ", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.index).toBe(2);
        expect(result.text).toBe("11 AM");
    });

    testSingleCase(chrono, "2020 at  11 AM ", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.index).toBe(5);
        expect(result.text).toBe("at  11 AM");
    });
});

test("Test - Time expression", function () {
    testSingleCase(chrono, "20:32:13", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("hour")).toBe(20);
        expect(result.start.get("minute")).toBe(32);
        expect(result.start.get("second")).toBe(13);
        expect(result.start.get("meridiem")).toBe(Meridiem.PM);

        expect(result.tags()).toContain("parser/ENTimeExpressionParser");
        expect(result.start.tags()).toContain("parser/ENTimeExpressionParser");
    });
});

test("Test - Time expression with clues", () => {
    testSingleCase(chrono, "1 at night", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("hour")).toBe(1);
        expect(result.start.get("meridiem")).toBe(Meridiem.AM);
    });

    testSingleCase(chrono, "1 in the afternoon", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("hour")).toBe(13);
        expect(result.start.get("meridiem")).toBe(Meridiem.PM);
    });
});

test("Test - Time expression after date", function () {
    testSingleCase(chrono, "05/31/2024 14:15", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);

        expect(result.start.get("year")).toBe(2024);
        expect(result.start.get("month")).toBe(5);
        expect(result.start.get("day")).toBe(31);

        expect(result.start.get("hour")).toBe(14);
        expect(result.start.get("minute")).toBe(15);
        expect(result.start.get("meridiem")).toBe(Meridiem.PM);

        expect(result.tags()).toContain("parser/ENTimeExpressionParser");
        expect(result.start.tags()).toContain("parser/ENTimeExpressionParser");
    });

    testSingleCase(chrono, "05/31/2024.14:15", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);

        expect(result.start.get("year")).toBe(2024);
        expect(result.start.get("month")).toBe(5);
        expect(result.start.get("day")).toBe(31);

        expect(result.start.get("hour")).toBe(14);
        expect(result.start.get("minute")).toBe(15);
        expect(result.start.get("meridiem")).toBe(Meridiem.PM);
    });

    testSingleCase(chrono, "05/31/2024:14:15", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);

        expect(result.start.get("year")).toBe(2024);
        expect(result.start.get("month")).toBe(5);
        expect(result.start.get("day")).toBe(31);

        expect(result.start.get("hour")).toBe(14);
        expect(result.start.get("minute")).toBe(15);
        expect(result.start.get("meridiem")).toBe(Meridiem.PM);
    });

    testSingleCase(chrono, "05/31/2024-14:15", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);

        expect(result.start.get("year")).toBe(2024);
        expect(result.start.get("month")).toBe(5);
        expect(result.start.get("day")).toBe(31);

        expect(result.start.get("hour")).toBe(14);
        expect(result.start.get("minute")).toBe(15);
        expect(result.start.get("meridiem")).toBe(Meridiem.PM);
    });
});

test("Test - Time expression before date", () => {
    testSingleCase(chrono, "14:15 05/31/2024", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);

        expect(result.start.get("year")).toBe(2024);
        expect(result.start.get("month")).toBe(5);
        expect(result.start.get("day")).toBe(31);

        expect(result.start.get("hour")).toBe(14);
        expect(result.start.get("minute")).toBe(15);
        expect(result.start.get("meridiem")).toBe(Meridiem.PM);
    });

    testSingleCase(chrono, "8:23 AM, Jul 9", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);

        expect(result.start.get("year")).toBe(2016);
        expect(result.start.get("month")).toBe(7);
        expect(result.start.get("day")).toBe(9);

        expect(result.start.get("hour")).toBe(8);
        expect(result.start.get("minute")).toBe(23);
        expect(result.start.get("meridiem")).toBe(Meridiem.AM);
    });

    testSingleCase(chrono, "8:23 AM ∙ Jul 9", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);

        expect(result.start.get("year")).toBe(2016);
        expect(result.start.get("month")).toBe(7);
        expect(result.start.get("day")).toBe(9);

        expect(result.start.get("hour")).toBe(8);
        expect(result.start.get("minute")).toBe(23);
        expect(result.start.get("meridiem")).toBe(Meridiem.AM);
    });
});

test("Test - A bare number followed by a colon should not merge backwards over the date that follows", () => {
    // "24:" here is a stray label, not "24:00" written with a colon and no minutes. Before the fix,
    // this bare hour would greedily merge with "July 23, 2026" across the colon, produce an invalid
    // 24 o'clock result, and get dropped entirely, taking the date with it and leaving only "at 3:30 PM".
    testSingleCase(chrono.strict, "24: July 23, 2026 at 3:30 PM", new Date(2026, 7 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe("July 23, 2026 at 3:30 PM");
        expect(text).not.toBe(result.text);

        expect(result.start.get("year")).toBe(2026);
        expect(result.start.get("month")).toBe(7);
        expect(result.start.get("day")).toBe(23);

        expect(result.start.get("hour")).toBe(15);
        expect(result.start.get("minute")).toBe(30);
        expect(result.start.get("meridiem")).toBe(Meridiem.PM);
    });

    // The forward direction ("date:time", no space) must keep working, since that's the case the
    // colon connector was added for in the first place.
    testSingleCase(chrono, "05/31/2024:14:15", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);

        expect(result.start.get("year")).toBe(2024);
        expect(result.start.get("month")).toBe(5);
        expect(result.start.get("day")).toBe(31);

        expect(result.start.get("hour")).toBe(14);
        expect(result.start.get("minute")).toBe(15);
        expect(result.start.get("meridiem")).toBe(Meridiem.PM);
    });
});

test("Test - Time range expression", function () {
    testSingleCase(chrono, "10:00:00 - 21:45:00", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.tags()).toContain("parser/ENTimeExpressionParser");

        expect(result.start.get("hour")).toBe(10);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start.get("second")).toBe(0);
        expect(result.start.get("meridiem")).toBe(Meridiem.AM);
        expect(result.start.tags()).toContain("parser/ENTimeExpressionParser");

        expect(result.end.get("hour")).toBe(21);
        expect(result.end.get("minute")).toBe(45);
        expect(result.end.get("second")).toBe(0);
        expect(result.end.get("meridiem")).toBe(Meridiem.PM);
        expect(result.end.tags()).toContain("parser/ENTimeExpressionParser");
    });

    testSingleCase(chrono, "10:00:00 until 21:45:00", new Date(2016, 10 - 1, 1, 11), (result, text) => {
        expect(result.text).toBe(text);

        expect(result.start.get("hour")).toBe(10);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start.get("second")).toBe(0);
        expect(result.start.get("meridiem")).toBe(Meridiem.AM);

        expect(result.end.get("hour")).toBe(21);
        expect(result.end.get("minute")).toBe(45);
        expect(result.end.get("second")).toBe(0);
        expect(result.end.get("meridiem")).toBe(Meridiem.PM);
    });

    testSingleCase(chrono, "10:00:00 till 21:45:00", new Date(2016, 10 - 1, 1, 11), (result, text) => {
        expect(result.text).toBe(text);

        expect(result.start.get("hour")).toBe(10);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start.get("second")).toBe(0);
        expect(result.start.get("meridiem")).toBe(Meridiem.AM);

        expect(result.end.get("hour")).toBe(21);
        expect(result.end.get("minute")).toBe(45);
        expect(result.end.get("second")).toBe(0);
        expect(result.end.get("meridiem")).toBe(Meridiem.PM);
    });

    testSingleCase(chrono, "10:00:00 through 21:45:00", new Date(2016, 10 - 1, 1, 11), (result, text) => {
        expect(result.text).toBe(text);

        expect(result.start.get("hour")).toBe(10);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start.get("second")).toBe(0);
        expect(result.start.get("meridiem")).toBe(Meridiem.AM);

        expect(result.end.get("hour")).toBe(21);
        expect(result.end.get("minute")).toBe(45);
        expect(result.end.get("second")).toBe(0);
        expect(result.end.get("meridiem")).toBe(Meridiem.PM);
    });
});

test("Parse an English between time range in a sentence", () => {
    testSingleCase(chrono, "Meet between 5 pm and 6 pm for coffee", new Date(2024, 0, 31, 12), (result) => {
        expect(result.index).toBe(5);
        expect(result.text).toBe("between 5 pm and 6 pm");
        expect(result.start).toBeDate(new Date(2024, 0, 31, 17));
        expect(result.end).toBeDate(new Date(2024, 0, 31, 18));
    });
});

test("Parse a strict between range across midnight", () => {
    testSingleCase(chrono.strict, "Between 11:30 PM and 1 AM", new Date(2024, 0, 31, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2024, 0, 31, 23, 30));
        expect(result.end).toBeDate(new Date(2024, 1, 1, 1));
    });
});

test("Infer the starting meridiem in a between range", () => {
    testSingleCase(chrono, "between 5 and 6 pm", new Date(2024, 0, 31, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("hour")).toBe(17);
        expect(result.end.get("hour")).toBe(18);
    });
});

test("Parse a between range with 24-hour clock times", () => {
    testSingleCase(chrono, "between 17:15 and 18:30", new Date(2024, 0, 31, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2024, 0, 31, 17, 15));
        expect(result.end).toBeDate(new Date(2024, 0, 31, 18, 30));
    });
});

test("Do not read a count as a between time range", () => {
    testUnexpectedResult(chrono, "between 5 and 6 people", new Date(2024, 0, 31, 12));
});

test("Do not start a range with and alone", () => {
    testSingleCase(chrono, "5 and 6 pm", new Date(2024, 0, 31, 12), (result) => {
        expect(result.index).toBe(6);
        expect(result.text).toBe("6 pm");
        expect(result.end).toBeNull();
    });
});

test("Test - Time non-range expression", function () {
    testSingleCase(chrono, "10:00:00 - 15/15", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe("10:00:00");

        expect(result.start.get("hour")).toBe(10);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start.get("second")).toBe(0);
        expect(result.start.get("meridiem")).toBe(Meridiem.AM);
    });
});

test("Test - Casual time number expression", function () {
    testSingleCase(chrono, "11 at night", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("year")).toBe(2016);
        expect(result.start.get("month")).toBe(10);
        expect(result.start.get("day")).toBe(1);
        expect(result.start.get("hour")).toBe(23);
    });

    testSingleCase(chrono, "11 tonight", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("year")).toBe(2016);
        expect(result.start.get("month")).toBe(10);
        expect(result.start.get("day")).toBe(1);
        expect(result.start.get("hour")).toBe(23);
    });

    testSingleCase(chrono, "6 in the morning", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("year")).toBe(2016);
        expect(result.start.get("month")).toBe(10);
        expect(result.start.get("day")).toBe(1);
        expect(result.start.get("hour")).toBe(6);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start.get("meridiem")).toBe(Meridiem.AM);
    });

    testSingleCase(chrono, "6 in the afternoon", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("year")).toBe(2016);
        expect(result.start.get("month")).toBe(10);
        expect(result.start.get("day")).toBe(1);
        expect(result.start.get("hour")).toBe(18);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start.get("meridiem")).toBe(Meridiem.PM);
    });
});

test("Test - Uppercase afternoon in a sentence", () => {
    testSingleCase(chrono, "Meet at 3:30 IN THE AFTERNOON.", new Date(2025, 0, 15, 8), (result) => {
        expect(result.index).toBe(5);
        expect(result.text).toBe("at 3:30 IN THE AFTERNOON");
        expect(result.start.get("hour")).toBe(15);
        expect(result.start.get("minute")).toBe(30);
        expect(result.start.get("meridiem")).toBe(Meridiem.PM);
    });
});

test("Test - Mixed case night", () => {
    testSingleCase(chrono, "11 at Night", new Date(2025, 0, 15, 8), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("hour")).toBe(23);
        expect(result.start.get("meridiem")).toBe(Meridiem.PM);
    });
});

test("Test - Explicit morning in title case", () => {
    testSingleCase(chrono, "6 in the Morning", new Date(2025, 0, 15, 8), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("hour")).toBe(6);
        expect(result.start.isCertain("meridiem")).toBe(true);
        expect(result.start.get("meridiem")).toBe(Meridiem.AM);
    });
});

test("Test - Time range's meridiem handling", function () {
    testSingleCase(chrono, "10 - 11 at night", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("year")).toBe(2016);
        expect(result.start.get("month")).toBe(10);
        expect(result.start.get("day")).toBe(1);
        expect(result.start.get("hour")).toBe(22);

        expect(result.end.get("year")).toBe(2016);
        expect(result.end.get("month")).toBe(10);
        expect(result.end.get("day")).toBe(1);
        expect(result.end.get("hour")).toBe(23);
    });

    testSingleCase(chrono, "8pm - 11", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("year")).toBe(2016);
        expect(result.start.get("month")).toBe(10);
        expect(result.start.get("day")).toBe(1);
        expect(result.start.get("hour")).toBe(20);
        expect(result.start.get("meridiem")).toBe(Meridiem.PM);

        expect(result.end.get("year")).toBe(2016);
        expect(result.end.get("month")).toBe(10);
        expect(result.end.get("day")).toBe(1);
        expect(result.end.get("hour")).toBe(23);
        expect(result.end.get("meridiem")).toBe(Meridiem.PM);
    });

    testSingleCase(chrono, "8 - 11pm", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("year")).toBe(2016);
        expect(result.start.get("month")).toBe(10);
        expect(result.start.get("day")).toBe(1);
        expect(result.start.get("hour")).toBe(20);
        expect(result.start.get("meridiem")).toBe(Meridiem.PM);

        expect(result.end.get("year")).toBe(2016);
        expect(result.end.get("month")).toBe(10);
        expect(result.end.get("day")).toBe(1);
        expect(result.end.get("hour")).toBe(23);
        expect(result.end.get("meridiem")).toBe(Meridiem.PM);
    });

    testSingleCase(chrono, "9 to 5pm", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("day")).toBe(1);
        expect(result.start.get("hour")).toBe(9);
        expect(result.start.get("meridiem")).toBe(Meridiem.AM);

        expect(result.end.get("day")).toBe(1);
        expect(result.end.get("hour")).toBe(17);
        expect(result.end.get("meridiem")).toBe(Meridiem.PM);
    });

    testSingleCase(chrono, "from 11:30 to 1pm", new Date(2016, 10 - 1, 1, 8), (result) => {
        expect(result.text).toBe("from 11:30 to 1pm");
        expect(result.start.get("day")).toBe(1);
        expect(result.start.get("hour")).toBe(11);
        expect(result.start.get("minute")).toBe(30);
        expect(result.start.get("meridiem")).toBe(Meridiem.AM);

        expect(result.end.get("day")).toBe(1);
        expect(result.end.get("hour")).toBe(13);
        expect(result.end.get("meridiem")).toBe(Meridiem.PM);
    });

    testSingleCase(chrono, "7 - 8", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("year")).toBe(2016);
        expect(result.start.get("month")).toBe(10);
        expect(result.start.get("day")).toBe(1);
        expect(result.start.get("hour")).toBe(7);
        expect(result.start.get("meridiem")).toBe(Meridiem.AM);

        expect(result.end.get("year")).toBe(2016);
        expect(result.end.get("month")).toBe(10);
        expect(result.end.get("day")).toBe(1);
        expect(result.end.get("hour")).toBe(8);
        expect(result.end.get("meridiem")).toBe(Meridiem.AM);
    });

    testSingleCase(chrono.fr, "1pm-3", new Date(2012, 7, 10), (result, text) => {
        expect(result.text).toBe(text);

        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(10);
        expect(result.start.get("hour")).toBe(13);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start.get("meridiem")).toBe(Meridiem.PM);
        expect(result.start.isCertain("meridiem")).toBe(true);

        expect(result.end.get("year")).toBe(2012);
        expect(result.end.get("month")).toBe(8);
        expect(result.end.get("day")).toBe(10);
        expect(result.end.get("hour")).toBe(15);
        expect(result.end.get("minute")).toBe(0);
        expect(result.end.get("meridiem")).toBe(Meridiem.PM);
        expect(result.end.isCertain("meridiem")).toBe(true);
    });

    testSingleCase(chrono.fr, "1am-3", new Date(2012, 7, 10), (result) => {
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(10);
        expect(result.start.get("hour")).toBe(1);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start.get("meridiem")).toBe(Meridiem.AM);
        expect(result.start.isCertain("meridiem")).toBe(true);

        expect(result.end.get("year")).toBe(2012);
        expect(result.end.get("month")).toBe(8);
        expect(result.end.get("day")).toBe(10);
        expect(result.end.get("hour")).toBe(3);
        expect(result.end.get("minute")).toBe(0);
        expect(result.end.get("meridiem")).toBe(Meridiem.AM);
        expect(result.end.isCertain("meridiem")).toBe(false);
    });

    testSingleCase(chrono.fr, "11pm-3", new Date(2012, 7, 10), (result) => {
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(10);
        expect(result.start.get("hour")).toBe(23);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start.get("meridiem")).toBe(Meridiem.PM);
        expect(result.start.isCertain("meridiem")).toBe(true);

        expect(result.end.get("year")).toBe(2012);
        expect(result.end.get("month")).toBe(8);
        expect(result.end.get("day")).toBe(11);
        expect(result.end.get("hour")).toBe(3);
        expect(result.end.get("minute")).toBe(0);
        expect(result.end.get("meridiem")).toBe(Meridiem.AM);
        expect(result.end.isCertain("meridiem")).toBe(false);
    });

    testSingleCase(chrono.fr, "12-3am", new Date(2012, 7, 10), (result) => {
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(10);
        expect(result.start.get("hour")).toBe(0);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start.get("meridiem")).toBe(Meridiem.AM);

        expect(result.end.get("year")).toBe(2012);
        expect(result.end.get("month")).toBe(8);
        expect(result.end.get("day")).toBe(10);
        expect(result.end.get("hour")).toBe(3);
        expect(result.end.get("minute")).toBe(0);
        expect(result.end.get("meridiem")).toBe(Meridiem.AM);
        expect(result.end.isCertain("meridiem")).toBe(true);
    });

    testSingleCase(chrono.fr, "12-3pm", new Date(2012, 7, 10), (result) => {
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(10);
        expect(result.start.get("hour")).toBe(12);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start.get("meridiem")).toBe(Meridiem.PM);

        expect(result.end.get("year")).toBe(2012);
        expect(result.end.get("month")).toBe(8);
        expect(result.end.get("day")).toBe(10);
        expect(result.end.get("hour")).toBe(15);
        expect(result.end.get("minute")).toBe(0);
        expect(result.end.get("meridiem")).toBe(Meridiem.PM);
        expect(result.end.isCertain("meridiem")).toBe(true);
    });
});

test("Test - Time range to the next day", () => {
    testSingleCase(chrono, "December 31, 2022 10:00 pm - 1:00 am", new Date(2017, 7 - 1, 7), (result) => {
        expect(result.start.get("day")).toBe(31);
        expect(result.start.get("month")).toBe(12);
        expect(result.start.get("year")).toBe(2022);
        expect(result.start.get("hour")).toBe(22);
        expect(result.start.get("meridiem")).toBe(Meridiem.PM);
    });

    testSingleCase(chrono, "December 31, 2022 10:00 pm - 12:00 am", new Date(2017, 7 - 1, 7), (result) => {
        expect(result.start.get("day")).toBe(31);
        expect(result.start.get("month")).toBe(12);
        expect(result.start.get("year")).toBe(2022);
        expect(result.start.get("hour")).toBe(22);
        expect(result.start.get("meridiem")).toBe(Meridiem.PM);
    });

    testSingleCase(chrono, "10pm to 2am", new Date(2024, 1 - 1, 31, 12), (result) => {
        expect(result.text).toBe("10pm to 2am");
        expect(result.start).toBeDate(new Date(2024, 1 - 1, 31, 22));
        expect(result.end).toBeDate(new Date(2024, 2 - 1, 1, 2));
    });

    testSingleCase(chrono, "11pm - 12am", new Date(2023, 12 - 1, 31, 12), (result) => {
        expect(result.text).toBe("11pm - 12am");
        expect(result.start).toBeDate(new Date(2023, 12 - 1, 31, 23));
        expect(result.end).toBeDate(new Date(2024, 1 - 1, 1, 0));
    });
});

test("Test - Time range from a morning start to an earlier bare end hour", () => {
    testSingleCase(chrono, "10am-1:30", new Date(2018, 4 - 1, 18, 10), (result) => {
        expect(result.text).toBe("10am-1:30");
        expect(result.start).toBeDate(new Date(2018, 4 - 1, 18, 10));
        expect(result.end).toBeDate(new Date(2018, 4 - 1, 18, 13, 30));
        expect(result.end.get("meridiem")).toBe(Meridiem.PM);
    });

    testSingleCase(chrono, "from 8am until 4", new Date(2018, 4 - 1, 18, 10), (result) => {
        expect(result.text).toBe("from 8am until 4");
        expect(result.start).toBeDate(new Date(2018, 4 - 1, 18, 8));
        expect(result.end).toBeDate(new Date(2018, 4 - 1, 18, 16));
    });

    testSingleCase(chrono, "tomorrow 10am-1:30", new Date(2018, 4 - 1, 18, 10), (result) => {
        expect(result.text).toBe("tomorrow 10am-1:30");
        expect(result.start).toBeDate(new Date(2018, 4 - 1, 19, 10));
        expect(result.end).toBeDate(new Date(2018, 4 - 1, 19, 13, 30));
    });

    testSingleCase(chrono, "12pm-1:30", new Date(2018, 4 - 1, 18, 10), (result) => {
        expect(result.text).toBe("12pm-1:30");
        expect(result.start).toBeDate(new Date(2018, 4 - 1, 18, 12));
        expect(result.end).toBeDate(new Date(2018, 4 - 1, 18, 13, 30));
    });

    testSingleCase(chrono, "10am-10:30", new Date(2018, 4 - 1, 18, 10), (result) => {
        expect(result.text).toBe("10am-10:30");
        expect(result.start).toBeDate(new Date(2018, 4 - 1, 18, 10));
        expect(result.end).toBeDate(new Date(2018, 4 - 1, 18, 10, 30));
    });

    testSingleCase(chrono, "10am-0:30", new Date(2018, 4 - 1, 18, 10), (result) => {
        expect(result.text).toBe("10am-0:30");
        expect(result.start).toBeDate(new Date(2018, 4 - 1, 18, 10));
        expect(result.end).toBeDate(new Date(2018, 4 - 1, 19, 0, 30));
    });
});

test("Test - Parsing causal positive cases", function () {
    testSingleCase(chrono.casual, "at 1", (result) => {
        expect(result.text).toBe("at 1");
        expect(result.start.get("hour")).toBe(1);
    });

    testSingleCase(chrono.casual, "at 12", (result) => {
        expect(result.text).toBe("at 12");
        expect(result.start.get("hour")).toBe(12);
    });

    testSingleCase(chrono.casual, "at 12.30", (result) => {
        expect(result.text).toBe("at 12.30");
        expect(result.start.get("hour")).toBe(12);
        expect(result.start.get("minute")).toBe(30);
    });
});

test("Test - Parsing negative cases : [year-like] pattern", function () {
    testUnexpectedResult(chrono, "2020");

    testUnexpectedResult(chrono, "2020  ");

    testUnexpectedResult(chrono, "2019 to 2020");
});

test("Test - Parsing negative cases : 'at [some numbers]'", function () {
    testUnexpectedResult(chrono, "I'm at 101,194 points!");

    testUnexpectedResult(chrono, "I'm at 101 points!");

    testUnexpectedResult(chrono, "I'm at 10.1");
});

test("Test - Parsing negative cases : 'at [some numbers] - [some numbers]'", function () {
    testUnexpectedResult(chrono, "I'm at 10.1 - 10.12");

    testUnexpectedResult(chrono, "I'm at 10 - 10.1");
});

test("Test - Parsing negative cases (Strict)", function () {
    testUnexpectedResult(chrono.strict, "I'm at 101,194 points!");

    testUnexpectedResult(chrono.strict, "I'm at 101 points!");

    testUnexpectedResult(chrono.strict, "I'm at 10.1");

    testUnexpectedResult(chrono.strict, "I'm at 10");

    testUnexpectedResult(chrono.strict, "2020");
});

test("Test - Parsing negative cases : 'at [some numbers] - [some numbers]' (Strict)", function () {
    testUnexpectedResult(chrono.strict, "I'm at 10.1 - 10.12");

    testUnexpectedResult(chrono.strict, "I'm at 10 - 10.1");

    testUnexpectedResult(chrono.strict, "I'm at 10 - 20");

    testUnexpectedResult(chrono.strict, "7-730");
});

test("Test - Forward time calculation 'forwardDate' flag", () => {
    testSingleCase(chrono, "1am", new Date(2022, 5 - 1, 26, 1, 57), { forwardDate: true }, (result) => {
        expect(result.start.get("year")).toBe(2022);
        expect(result.start.get("month")).toBe(5);
        expect(result.start.get("day")).toBe(27);
        expect(result.start.get("hour")).toBe(1);
    });

    testSingleCase(chrono, "11am", new Date(2016, 10 - 1, 1, 12), { forwardDate: true }, (result) => {
        expect(result.start.get("year")).toBe(2016);
        expect(result.start.get("month")).toBe(10);
        expect(result.start.get("day")).toBe(2);
        expect(result.start.get("hour")).toBe(11);
    });

    testSingleCase(chrono, "  11am to 1am  ", new Date(2016, 10 - 1, 1, 12), { forwardDate: true }, (result) => {
        expect(result.start.get("year")).toBe(2016);
        expect(result.start.get("month")).toBe(10);
        expect(result.start.get("day")).toBe(2);
        expect(result.start.get("hour")).toBe(11);

        expect(result.end).not.toBeNull();
        expect(result.end.get("year")).toBe(2016);
        expect(result.end.get("month")).toBe(10);
        expect(result.end.get("day")).toBe(3);
        expect(result.end.get("hour")).toBe(1);
    });

    testSingleCase(chrono, "  10am to 12pm  ", new Date(2016, 10 - 1, 1, 11), { forwardDate: true }, (result) => {
        expect(result.start.get("year")).toBe(2016);
        expect(result.start.get("month")).toBe(10);
        expect(result.start.get("day")).toBe(2);
        expect(result.start.get("hour")).toBe(10);

        expect(result.end).not.toBeNull();
        expect(result.end.get("year")).toBe(2016);
        expect(result.end.get("month")).toBe(10);
        expect(result.end.get("day")).toBe(2);
        expect(result.end.get("hour")).toBe(12);
    });
});

test("Test - Test - Forward time calculation 'forwardDate' flag in different timezones", () => {
    testSingleCase(
        chrono,
        "1am",
        {
            instant: new Date("Wed May 26 2022 01:57:00 GMT-0500 (CDT)"),
            timezone: "CDT",
        },
        {
            forwardDate: true,
        },
        (result) => {
            expect(result.start.get("year")).toBe(2022);
            expect(result.start.get("month")).toBe(5);
            expect(result.start.get("day")).toBe(27);
            expect(result.start.get("hour")).toBe(1);
        }
    );
});

test("Test - Time after a date and a dash is not a timezone offset", function () {
    testSingleCase(chrono, "06/16/2022-05:00 PM", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("month")).toBe(6);
        expect(result.start.get("day")).toBe(16);
        expect(result.start.get("hour")).toBe(17);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start.isCertain("timezoneOffset")).toBe(false);
    });

    testSingleCase(chrono, "05/31/2024-13:15", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("day")).toBe(31);
        expect(result.start.get("hour")).toBe(13);
        expect(result.start.get("minute")).toBe(15);
        expect(result.start.isCertain("timezoneOffset")).toBe(false);
    });

    testSingleCase(chrono, "June 16, 2022-05:00 PM", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("day")).toBe(16);
        expect(result.start.get("hour")).toBe(17);
        expect(result.start.isCertain("timezoneOffset")).toBe(false);
    });
});

test("Test - Timezone offset still applies to a date when it can't be a time", function () {
    testSingleCase(chrono, "June 16, 2022 -0500", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("day")).toBe(16);
        expect(result.start.get("timezoneOffset")).toBe(-300);
    });

    testSingleCase(chrono, "06/16/2022 -05:00", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("day")).toBe(16);
        expect(result.start.get("timezoneOffset")).toBe(-300);
    });

    testSingleCase(chrono, "06/16/2022 +05:00", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("day")).toBe(16);
        expect(result.start.get("timezoneOffset")).toBe(300);
    });

    testSingleCase(chrono, "June 16, 2022 GMT-05:00", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("day")).toBe(16);
        expect(result.start.get("timezoneOffset")).toBe(-300);
    });

    testSingleCase(chrono, "2002-09-24-06:00", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("day")).toBe(24);
        expect(result.start.get("timezoneOffset")).toBe(-360);
    });

    testSingleCase(chrono, "2002-09-24+06:00", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("day")).toBe(24);
        expect(result.start.get("timezoneOffset")).toBe(360);
    });
});
