import * as chrono from "../../src/";
import { testSingleCase, testUnexpectedResult } from "../test_util";
import { Meridiem } from "../../src/";

test("Test - 'last night' uses the reference timezone calendar", () => {
    const local = new Date(2012, 7, 1, 4);
    // The reference timezone is 3 hours ahead of the system timezone.
    const reference = { instant: local, timezone: -local.getTimezoneOffset() + 180 };
    testSingleCase(chrono, "Deadline is last night", reference, (result) => {
        expect(result.index).toBe(12);
        expect(result.text).toBe("last night");
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(7);
        expect(result.start.get("day")).toBe(31);
    });
});

test("Test - Single Expression", () => {
    testSingleCase(chrono.casual, "The Deadline is now", new Date(2012, 7, 10, 8, 9, 10, 11), (result) => {
        expect(result.index).toBe(16);
        expect(result.text).toBe("now");

        expect(result.start).not.toBeNull();
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(10);
        expect(result.start.get("hour")).toBe(8);
        expect(result.start.get("minute")).toBe(9);
        expect(result.start.get("second")).toBe(10);
        expect(result.start.get("millisecond")).toBe(11);
        expect(result.start.get("timezoneOffset")).toBe(result.refDate.getTimezoneOffset() * -1);

        expect(result.start).toBeDate(result.refDate);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 8, 9, 10, 11));
    });

    testSingleCase(
        chrono.casual,
        "The Deadline is now, without implicit local timezone",
        { instant: new Date(1637674343000), timezone: null },
        (result) => {
            expect(result.text).toBe("now");
            expect(result.start).toBeDate(new Date(1637674343000));

            // Although the timezone is not specified, we need to assume it is similar to the system default.
            // We also must allow the timezoneOffset to be overridden. Otherwise, the "now" meaning is incorrect.
            // expect(result.start.isCertain("timezoneOffset")).toBe(false);
        }
    );

    testSingleCase(chrono.casual, "The Deadline is today", new Date(2012, 7, 10, 14, 12), (result) => {
        expect(result.index).toBe(16);
        expect(result.text).toBe("today");

        expect(result.start).not.toBeNull();
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(10);

        expect(result.start).toBeDate(new Date(2012, 7, 10, 14, 12));
    });

    testSingleCase(chrono.casual, "The Deadline is Tomorrow", new Date(2012, 7, 10, 17, 10), (result) => {
        expect(result.index).toBe(16);
        expect(result.text).toBe("Tomorrow");

        expect(result.start).not.toBeNull();
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(11);

        expect(result.start).toBeDate(new Date(2012, 7, 11, 17, 10));
    });

    testSingleCase(chrono.casual, "The Deadline is Tomorrow", new Date(2012, 7, 10, 1), (result) => {
        expect(result.start).toBeDate(new Date(2012, 7, 11, 1));
    });

    testSingleCase(chrono.casual, "The Deadline was yesterday", new Date(2012, 7, 10, 12), (result) => {
        expect(result.index).toBe(17);
        expect(result.text).toBe("yesterday");

        expect(result.start).not.toBeNull();
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(9);

        expect(result.start).toBeDate(new Date(2012, 7, 9, 12));
    });

    testSingleCase(chrono.casual, "The Deadline was last night ", new Date(2012, 7, 10, 12), (result) => {
        expect(result.index).toBe(17);
        expect(result.text).toBe("last night");

        expect(result.start).not.toBeNull();
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(9);
        expect(result.start.get("hour")).toBe(0);

        expect(result.start).toBeDate(new Date(2012, 7, 9, 0));
    });

    testSingleCase(chrono.casual, "The Deadline was this morning ", new Date(2012, 7, 10, 12), (result) => {
        expect(result.index).toBe(17);
        expect(result.text).toBe("this morning");

        expect(result.start).not.toBeNull();
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(10);
        expect(result.start.get("hour")).toBe(6);

        expect(result.start).toBeDate(new Date(2012, 7, 10, 6));
    });

    testSingleCase(chrono.casual, "The Deadline was this afternoon ", new Date(2012, 7, 10, 12), (result) => {
        expect(result.index).toBe(17);
        expect(result.text).toBe("this afternoon");

        expect(result.start).not.toBeNull();
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(10);
        expect(result.start.get("hour")).toBe(15);

        expect(result.start).toBeDate(new Date(2012, 7, 10, 15));
    });

    testSingleCase(chrono.casual, "The Deadline was this evening ", new Date(2012, 7, 10, 12), (result) => {
        expect(result.index).toBe(17);
        expect(result.text).toBe("this evening");

        expect(result.start).not.toBeNull();
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(10);
        expect(result.start.get("hour")).toBe(20);

        expect(result.start).toBeDate(new Date(2012, 7, 10, 20));
    });

    testSingleCase(chrono.casual, "The Deadline is midnight ", new Date(2012, 7, 10, 12), (result) => {
        expect(result.text).toBe("midnight");
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(11);
        expect(result.start.get("hour")).toBe(0);
    });

    // "Midnight" at 0~2AM, assume it's the passed midnight
    testSingleCase(chrono.casual, "The Deadline was midnight ", new Date(2012, 8 - 1, 10, 1), (result) => {
        expect(result.text).toBe("midnight");
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(10);
        expect(result.start.get("hour")).toBe(0);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start.get("second")).toBe(0);
        expect(result.start.get("millisecond")).toBe(0);
    });

    // "Midnight" at 0~2AM with forwardDate option, should be the next night
    testSingleCase(
        chrono.casual,
        "The Deadline was midnight ",
        new Date(2012, 8 - 1, 10, 1),
        { forwardDate: true },
        (result) => {
            expect(result.text).toBe("midnight");
            expect(result.start.get("year")).toBe(2012);
            expect(result.start.get("month")).toBe(8);
            expect(result.start.get("day")).toBe(11);
            expect(result.start.get("hour")).toBe(0);
            expect(result.start.get("minute")).toBe(0);
            expect(result.start.get("second")).toBe(0);
            expect(result.start.get("millisecond")).toBe(0);
        }
    );
});

test("Test - Combined Expression", () => {
    testSingleCase(chrono.casual, "The Deadline is today 5PM", new Date(2012, 7, 10, 12), (result) => {
        expect(result.index).toBe(16);
        expect(result.text).toBe("today 5PM");

        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(10);
        expect(result.start.get("hour")).toBe(17);

        expect(result.start).toBeDate(new Date(2012, 7, 10, 17));
    });

    testSingleCase(chrono.casual, "Tomorrow at noon", new Date(2012, 8 - 1, 10, 14), (result) => {
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(11);
        expect(result.start.get("hour")).toBe(12);

        expect(result.start).toBeDate(new Date(2012, 8 - 1, 11, 12));
    });
});

test("Midnight to noon keeps both times on the day of the coming midnight", () => {
    testSingleCase(chrono.casual, "from midnight to noon", new Date(2024, 11, 31, 10), (result) => {
        expect(result.index).toBe(5);
        expect(result.text).toBe("midnight to noon");
        expect(result.start).toBeDate(new Date(2025, 0, 1, 0));
        expect(result.end).toBeDate(new Date(2025, 0, 1, 12));
    });
});

test("Noon to midnight ends the following day even when parsed early in the morning", () => {
    testSingleCase(chrono.casual, "from noon to midnight", new Date(2024, 0, 31, 1), (result) => {
        expect(result.index).toBe(5);
        expect(result.text).toBe("noon to midnight");
        expect(result.start).toBeDate(new Date(2024, 0, 31, 12));
        expect(result.end).toBeDate(new Date(2024, 1, 1, 0));
    });
});

test("Test - Casual date range", () => {
    testSingleCase(chrono.casual, "The event is today - next friday", new Date(2012, 7, 4, 12), (result) => {
        expect(result.index).toBe(13);
        expect(result.text).toBe("today - next friday");

        expect(result.start).not.toBeNull();
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(4);
        expect(result.start.get("hour")).toBe(12);

        expect(result.start).toBeDate(new Date(2012, 7, 4, 12));

        expect(result.end).not.toBeNull();
        expect(result.end.get("year")).toBe(2012);
        expect(result.end.get("month")).toBe(8);
        expect(result.end.get("day")).toBe(10);
        expect(result.end.get("hour")).toBe(12);

        expect(result.end).toBeDate(new Date(2012, 7, 10, 12));
    });

    testSingleCase(chrono.casual, "The event is today - next friday", new Date(2012, 7, 10, 12), (result) => {
        expect(result.index).toBe(13);
        expect(result.text).toBe("today - next friday");

        expect(result.start).not.toBeNull();
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(10);
        expect(result.start.get("hour")).toBe(12);

        expect(result.start).toBeDate(new Date(2012, 7, 10, 12));

        expect(result.end).not.toBeNull();
        expect(result.end.get("year")).toBe(2012);
        expect(result.end.get("month")).toBe(8);
        expect(result.end.get("day")).toBe(17);
        expect(result.end.get("hour")).toBe(12);

        expect(result.end).toBeDate(new Date(2012, 7, 17, 12));
    });
});

test("Test - Casual time implication", () => {
    testSingleCase(
        chrono.casual,
        "annual leave from today morning to tomorrow",
        new Date(2012, 8 - 1, 4, 12),
        (result) => {
            expect(result.text).toBe("today morning to tomorrow");

            expect(result.start.get("month")).toBe(8);
            expect(result.start.get("day")).toBe(4);
            expect(result.start.get("hour")).toBe(6);
            expect(result.start.isCertain("hour")).toBe(false);

            expect(result.end.get("month")).toBe(8);
            expect(result.end.get("day")).toBe(5);
            expect(result.end.get("hour")).toBe(12);
            expect(result.end.isCertain("hour")).toBe(false);
        }
    );

    testSingleCase(
        chrono.casual,
        "annual leave from today to tomorrow afternoon",
        new Date(2012, 8 - 1, 4, 12),
        (result) => {
            expect(result.text).toBe("today to tomorrow afternoon");

            expect(result.start.get("month")).toBe(8);
            expect(result.start.get("day")).toBe(4);
            expect(result.start.get("hour")).toBe(12);
            expect(result.start.isCertain("hour")).toBe(false);

            expect(result.end.get("month")).toBe(8);
            expect(result.end.get("day")).toBe(5);
            expect(result.end.get("hour")).toBe(15);
            expect(result.end.isCertain("hour")).toBe(false);
        }
    );
});

test("Test - last night at 8 implies PM", () => {
    testSingleCase(chrono, "last night at 8", new Date(2012, 7, 10, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.tags()).toContain("casualReference/night");
        expect(result.start.get("hour")).toBe(20);
        expect(result.start.isCertain("hour")).toBe(true);
        expect(result.start.get("meridiem")).toBe(Meridiem.PM);
        expect(result.start.isCertain("meridiem")).toBe(false);
        expect(result.start).toBeDate(new Date(2012, 7, 9, 20));
    });
});

test("Test - last night with minutes and a timezone", () => {
    testSingleCase(chrono, "We met last night at 9:15 UTC.", new Date(2012, 7, 10, 12), (result) => {
        expect(result.index).toBe(7);
        expect(result.text).toBe("last night at 9:15 UTC");
        expect(result.start.get("timezoneOffset")).toBe(0);
        expect(result.start).toBeDate(new Date("2012-08-09T21:15:00Z"));
    });
});

test("Test - last night keeps early hours in the morning", () => {
    testSingleCase(chrono, "last night at 2", new Date(2012, 7, 10, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("hour")).toBe(2);
        expect(result.start.get("meridiem")).toBe(Meridiem.AM);
    });
});

test("Test - explicit AM takes precedence over last night", () => {
    testSingleCase(chrono, "last night at 8 AM", new Date(2012, 7, 10, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("hour")).toBe(8);
        expect(result.start.isCertain("meridiem")).toBe(true);
        expect(result.start.get("meridiem")).toBe(Meridiem.AM);
    });
});

test("Test - last night implies PM at both ends of a time range", () => {
    testSingleCase(chrono, "last night from 8 to 10", new Date(2012, 7, 10, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 7, 9, 20));
        expect(result.end).toBeDate(new Date(2012, 7, 9, 22));
        expect(result.end.get("meridiem")).toBe(Meridiem.PM);
        expect(result.end.isCertain("meridiem")).toBe(false);
    });
});

test("Test - last night after a time range", () => {
    testSingleCase(chrono, "8 to 10 last night", new Date(2012, 7, 10, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 7, 9, 20));
        expect(result.end).toBeDate(new Date(2012, 7, 9, 22));
    });
});

test("Test - last night with a dashed time range", () => {
    testSingleCase(chrono, "last night 8 - 10", new Date(2012, 7, 10, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 7, 9, 20));
        expect(result.end).toBeDate(new Date(2012, 7, 9, 22));
    });
});

test("Test - last night preserves the minutes in a time range", () => {
    testSingleCase(chrono, "last night from 8:00 to 10:30", new Date(2012, 7, 10, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 7, 9, 20));
        expect(result.end).toBeDate(new Date(2012, 7, 9, 22, 30));
    });
});

test("Test - last night keeps an overnight range in order", () => {
    testSingleCase(chrono, "last night from 11 to 2", new Date(2013, 0, 1, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 11, 31, 23));
        expect(result.end).toBeDate(new Date(2013, 0, 1, 2));
    });
});

test("Test - last night before a range ending in explicit AM after midnight", () => {
    testSingleCase(chrono, "last night from 11 to 2 AM", new Date(2012, 7, 10, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 7, 9, 23));
        expect(result.end).toBeDate(new Date(2012, 7, 10, 2));
        expect(result.end.isCertain("meridiem")).toBe(true);
    });
});

test("Test - tonight does not force PM on the end of an overnight range", () => {
    testSingleCase(chrono, "tonight from 11 to 2", new Date(2012, 7, 10, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 23));
        expect(result.end).toBeDate(new Date(2012, 7, 11, 2));
    });
});

test("Test - last night with a 24-hour range end", () => {
    testSingleCase(chrono, "last night from 8 to 22:30", new Date(2012, 7, 10, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 7, 9, 20));
        expect(result.end).toBeDate(new Date(2012, 7, 9, 22, 30));
    });
});

test("Test - tonight keeps its default PM for a single time", () => {
    testSingleCase(chrono, "tonight at 5", new Date(2012, 7, 10, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 17));
    });
});

test("Test - an explicit AM applies to the whole morning range despite last night", () => {
    testSingleCase(chrono, "last night from 8 to 10 AM", new Date(2012, 7, 10, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 7, 9, 8));
        expect(result.end).toBeDate(new Date(2012, 7, 9, 10));
        expect(result.end.isCertain("meridiem")).toBe(true);
    });
});

test("Test - last night respects a PM end earlier in the hour", () => {
    testSingleCase(chrono, "last night from 8:30 to 8:15 PM", new Date(2012, 7, 10, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 7, 9, 8, 30));
        expect(result.end).toBeDate(new Date(2012, 7, 9, 20, 15));
    });
});

test("Test - Random text", () => {
    testSingleCase(chrono, "tonight", new Date(2012, 1 - 1, 1, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.tags()).toContain("casualReference/night");
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(1);
        expect(result.start.get("day")).toBe(1);
        expect(result.start.get("hour")).toBe(22);
        expect(result.start.get("meridiem")).toBe(Meridiem.PM);
    });

    testSingleCase(chrono, "tonight 8pm", new Date(2012, 1 - 1, 1, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("hour")).toBe(20);
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(1);
        expect(result.start.get("day")).toBe(1);
        expect(result.start.get("meridiem")).toBe(Meridiem.PM);
    });

    testSingleCase(chrono, "tonight at 8", new Date(2012, 1 - 1, 1, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("hour")).toBe(20);
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(1);
        expect(result.start.get("day")).toBe(1);
        expect(result.start.get("meridiem")).toBe(Meridiem.PM);
    });

    testSingleCase(chrono, "tomorrow before 4pm", new Date(2012, 1 - 1, 1, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("hour")).toBe(16);
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(1);
        expect(result.start.get("day")).toBe(2);
        expect(result.start.get("meridiem")).toBe(Meridiem.PM);
    });

    testSingleCase(chrono, "tomorrow after 4pm", new Date(2012, 1 - 1, 1, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("hour")).toBe(16);
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(1);
        expect(result.start.get("day")).toBe(2);
        expect(result.start.get("meridiem")).toBe(Meridiem.PM);
    });

    testSingleCase(chrono, "thurs", (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("weekday")).toBe(4);
    });

    testSingleCase(chrono, "thurs", (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("weekday")).toBe(4);
    });

    testSingleCase(chrono, "tues", (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("weekday")).toBe(2);
    });

    testSingleCase(chrono, "Tues. at 3pm", new Date(2026, 11 - 1, 4, 12), (result) => {
        expect(result.text).toBe("Tues. at 3pm");
        expect(result.start.get("weekday")).toBe(2);
        expect(result.start.get("hour")).toBe(15);
    });

    testSingleCase(chrono, "this evening", new Date(2016, 10 - 1, 1), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("year")).toBe(2016);
        expect(result.start.get("month")).toBe(10);
        expect(result.start.get("day")).toBe(1);
        expect(result.start.get("hour")).toBe(20);
    });

    testSingleCase(chrono, "yesterday afternoon", new Date(2016, 10 - 1, 1), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("year")).toBe(2016);
        expect(result.start.get("month")).toBe(9);
        expect(result.start.get("day")).toBe(30);
        expect(result.start.get("hour")).toBe(15);
    });

    testSingleCase(chrono, "tomorrow morning", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("year")).toBe(2016);
        expect(result.start.get("month")).toBe(10);
        expect(result.start.get("day")).toBe(2);
        expect(result.start.get("hour")).toBe(6);
    });

    testSingleCase(chrono, "this afternoon at 3", new Date(2016, 10 - 1, 1, 8), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("year")).toBe(2016);
        expect(result.start.get("month")).toBe(10);
        expect(result.start.get("day")).toBe(1);
        expect(result.start.get("hour")).toBe(15);
    });

    testSingleCase(chrono.casual, "at midnight on 12th August", new Date(2012, 8 - 1, 10, 15), (result) => {
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(12);
        expect(result.start.get("hour")).toBe(0);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start.get("second")).toBe(0);
        expect(result.start.get("millisecond")).toBe(0);
    });
});

test("Test - Casual time with timezone", () => {
    testSingleCase(chrono, "Jan 1, 2020 Morning UTC", (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("year")).toBe(2020);
        expect(result.start.get("month")).toBe(1);
        expect(result.start.get("day")).toBe(1);
        expect(result.start.get("hour")).toBe(6);

        expect(result.start.get("timezoneOffset")).toStrictEqual(0);
        expect(result).toBeDate(new Date("2020-01-01T06:00:00.000Z"));
    });

    testSingleCase(chrono, "Jan 1, 2020 Evening JST", (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start.get("year")).toBe(2020);
        expect(result.start.get("month")).toBe(1);
        expect(result.start.get("day")).toBe(1);
        expect(result.start.get("hour")).toBe(20);

        expect(result.start.get("timezoneOffset")).toStrictEqual(540);
        expect(result).toBeDate(new Date("Wed Jan 01 2020 20:00:00 GMT+0900 (Japan Standard Time)"));
    });
});

test("Test - Random negative text", () => {
    testUnexpectedResult(chrono, "notoday");

    testUnexpectedResult(chrono, "tdtmr");

    testUnexpectedResult(chrono, "xyesterday");

    testUnexpectedResult(chrono, "nowhere");

    testUnexpectedResult(chrono, "noway");

    testUnexpectedResult(chrono, "knowledge");

    testUnexpectedResult(chrono, "mar");

    testUnexpectedResult(chrono, "jan");

    testUnexpectedResult(chrono, "do I have the money");

    testUnexpectedResult(chrono, "I may by here. May the force be with you. Theresa may become PM soon.");

    testUnexpectedResult(chrono, "XXX is set to be released in the second half of 2025");

    testUnexpectedResult(chrono.casual, "do I have the money");

    testUnexpectedResult(chrono.en.GB, "do I have the money");
});

test("Test - 'day before yesterday' without 'the'", () => {
    testSingleCase(chrono.casual, "We met day before yesterday", new Date(2012, 7, 10, 12), (result) => {
        expect(result.index).toBe(7);
        expect(result.text).toBe("day before yesterday");
        expect(result.start).toBeDate(new Date(2012, 7, 8, 12));
    });
});

test("Test - 'day after tomorrow' without 'the'", () => {
    testSingleCase(chrono.casual, "Due day after tomorrow", new Date(2012, 7, 10, 12), (result) => {
        expect(result.index).toBe(4);
        expect(result.text).toBe("day after tomorrow");
        expect(result.start).toBeDate(new Date(2012, 7, 12, 12));
    });
});

test("Test - 'day before yesterday' merges with following time", () => {
    testSingleCase(chrono.casual, "day before yesterday at 5pm", new Date(2012, 7, 10, 12), (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("day before yesterday at 5pm");
        expect(result.start).toBeDate(new Date(2012, 7, 8, 17));
    });
});

test("Test - 'the day after tomorrow' and counted forms keep existing behavior", () => {
    testSingleCase(chrono.casual, "the day after tomorrow", new Date(2012, 7, 10, 12), (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("the day after tomorrow");
        expect(result.start).toBeDate(new Date(2012, 7, 12, 12));
    });

    testSingleCase(chrono.casual, "the day before yesterday", new Date(2012, 7, 10, 12), (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("the day before yesterday");
        expect(result.start).toBeDate(new Date(2012, 7, 8, 12));
    });

    testSingleCase(chrono.casual, "two days after tomorrow", new Date(2012, 7, 10, 12), (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("two days after tomorrow");
        expect(result.start).toBeDate(new Date(2012, 7, 13, 12));
    });
});

test("Test - Word ending in 'the' before 'day before yesterday' still matches", () => {
    testSingleCase(chrono.casual, "We couldn't breathe day before yesterday", new Date(2012, 7, 10, 12), (result) => {
        expect(result.index).toBe(20);
        expect(result.text).toBe("day before yesterday");
        expect(result.start).toBeDate(new Date(2012, 7, 8, 12));
    });
});

test("Test - 'day before today' and 'day after today'", () => {
    testSingleCase(chrono.casual, "It happened day before today", new Date(2012, 7, 10, 12), (result) => {
        expect(result.index).toBe(12);
        expect(result.text).toBe("day before today");
        expect(result.start).toBeDate(new Date(2012, 7, 9, 12));
    });

    testSingleCase(chrono.casual, "Schedule it day after today", new Date(2012, 7, 10, 12), (result) => {
        expect(result.index).toBe(12);
        expect(result.text).toBe("day after today");
        expect(result.start).toBeDate(new Date(2012, 7, 11, 12));
    });
});

test("Test - 'N days before today' and 'N days after today'", () => {
    testSingleCase(chrono.casual, "3 days before today", new Date(2012, 7, 10, 12), (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("3 days before today");
        expect(result.start).toBeDate(new Date(2012, 7, 7, 12));
    });

    testSingleCase(chrono.casual, "Deadline is 5 days after today", new Date(2012, 7, 10, 12), (result) => {
        expect(result.index).toBe(12);
        expect(result.text).toBe("5 days after today");
        expect(result.start).toBeDate(new Date(2012, 7, 15, 12));
    });

    testSingleCase(chrono.casual, "two days before today", new Date(2012, 7, 10, 12), (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("two days before today");
        expect(result.start).toBeDate(new Date(2012, 7, 8, 12));
    });

    testSingleCase(chrono.casual, "four days after today at 9am", new Date(2012, 7, 10, 12), (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("four days after today at 9am");
        expect(result.start).toBeDate(new Date(2012, 7, 14, 9));
    });
});
