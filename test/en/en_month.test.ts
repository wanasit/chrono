import * as chrono from "../../src";
import { testSingleCase, testUnexpectedResult } from "../test_util";

test("Test - 'February' uses the reference timezone calendar", () => {
    const local = new Date(2021, 7, 2, 22);
    // The reference timezone is 3 hours ahead of the system timezone.
    const reference = { instant: local, timezone: -local.getTimezoneOffset() + 180 };
    testSingleCase(chrono, "Deadline is February", reference, (result) => {
        expect(result.index).toBe(12);
        expect(result.text).toBe("February");
        expect(result.start.get("year")).toBe(2022);
        expect(result.start.get("month")).toBe(2);
        expect(result.start.get("day")).toBe(1);
    });
});

test("Test - Month-Year expression", function () {
    testSingleCase(chrono, "September 2012", (result) => {
        expect(result.text).toBe("September 2012");

        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(9);
        expect(result.start.get("day")).toBe(1);

        expect(result.start.isCertain("year")).toBe(true);
        expect(result.start.isCertain("month")).toBe(true);
        expect(result.start.isCertain("day")).toBe(false);

        expect(result.start).toBeDate(new Date(2012, 9 - 1, 1, 12));
    });

    testSingleCase(chrono, "Sept 2012", (result) => {
        expect(result.text).toBe("Sept 2012");

        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(9);
        expect(result.start.get("day")).toBe(1);

        expect(result.start.isCertain("year")).toBe(true);
        expect(result.start.isCertain("month")).toBe(true);
        expect(result.start.isCertain("day")).toBe(false);

        expect(result.start).toBeDate(new Date(2012, 9 - 1, 1, 12));
    });

    testSingleCase(chrono, "Sep 2012", (result) => {
        expect(result.text).toBe("Sep 2012");

        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(9);
        expect(result.start.get("day")).toBe(1);

        expect(result.start.isCertain("year")).toBe(true);
        expect(result.start.isCertain("month")).toBe(true);
        expect(result.start.isCertain("day")).toBe(false);

        expect(result.start).toBeDate(new Date(2012, 9 - 1, 1, 12));
    });

    testSingleCase(chrono, "Sep. 2012", (result) => {
        expect(result.text).toBe("Sep. 2012");

        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(9);
        expect(result.start.get("day")).toBe(1);

        expect(result.start.isCertain("year")).toBe(true);
        expect(result.start.isCertain("month")).toBe(true);
        expect(result.start.isCertain("day")).toBe(false);

        expect(result.start).toBeDate(new Date(2012, 9 - 1, 1, 12));
    });

    testSingleCase(chrono, "Sep-2012", (result) => {
        expect(result.start).not.toBeNull();
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(9);

        expect(result.index).toBe(0);
        expect(result.text).toBe("Sep-2012");

        expect(result.start).toBeDate(new Date(2012, 9 - 1, 1, 12));
    });

    testSingleCase(chrono, "in June of 2022", (result) => {
        expect(result.text).toContain("June of 2022");

        expect(result.start).not.toBeNull();
        expect(result.start.get("year")).toBe(2022);
        expect(result.start.get("month")).toBe(6);
    });

    testSingleCase(chrono, "Statement of comprehensive income for the year ended Dec. 2021", (result) => {
        expect(result.text).toBe("Dec. 2021");

        expect(result.start.get("year")).toBe(2021);
        expect(result.start.get("month")).toBe(12);

        expect(result.start.isCertain("year")).toBe(true);
        expect(result.start.isCertain("month")).toBe(true);
        expect(result.start.isCertain("day")).toBe(false);
    });
});

test("Test - Month-Year expression after uppercase non-date text", () => {
    const text = "STATEMENT OF COMPREHENSIVE INCOME FOR THE YEAR ENDED Dec. 2021";
    testSingleCase(chrono, text, new Date(2025, 0, 1), (result) => {
        expect(result.index).toBe(53);
        expect(result.text).toBe("Dec. 2021");
        expect(result.start).toBeDate(new Date(2021, 11, 1, 12));
    });
});

test("Test - Month-Only expression", function () {
    testSingleCase(chrono, "In January", new Date(2020, 11 - 1, 22), (result) => {
        expect(result.text).toContain("January");

        expect(result.start).not.toBeNull();
        expect(result.start.get("year")).toBe(2021);
        expect(result.start.get("month")).toBe(1);
        expect(result.start.get("day")).toBe(1);

        expect(result.start.isCertain("year")).toBe(false);
        expect(result.start.isCertain("month")).toBe(true);
        expect(result.start.isCertain("day")).toBe(false);

        expect(result.start).toBeDate(new Date(2021, 1 - 1, 1, 12));
    });

    testSingleCase(chrono, "in Jan", new Date(2020, 11 - 1, 22), (result) => {
        expect(result.text).toContain("Jan");

        expect(result.start).not.toBeNull();
        expect(result.start.get("year")).toBe(2021);
        expect(result.start.get("month")).toBe(1);
        expect(result.start.get("day")).toBe(1);

        expect(result.start.isCertain("year")).toBe(false);
        expect(result.start.isCertain("month")).toBe(true);
        expect(result.start.isCertain("day")).toBe(false);

        expect(result.start).toBeDate(new Date(2021, 1 - 1, 1, 12));
    });

    testSingleCase(chrono, "May", new Date(2020, 11 - 1, 22), (result) => {
        expect(result.text).toContain("May");

        expect(result.start).not.toBeNull();
        expect(result.start.get("year")).toBe(2021);
        expect(result.start.get("month")).toBe(5);
        expect(result.start.get("day")).toBe(1);

        expect(result.start.isCertain("year")).toBe(false);
        expect(result.start.isCertain("month")).toBe(true);
        expect(result.start.isCertain("day")).toBe(false);

        expect(result.start).toBeDate(new Date(2021, 5 - 1, 1, 12));
    });
});

test("Test - Ignore a bare month abbreviation", () => {
    testUnexpectedResult(chrono, "jan", new Date(2024, 11, 15));
});

test("Test - Ignore a bare month abbreviation followed by a space", () => {
    testUnexpectedResult(chrono, "jan ", new Date(2024, 11, 15));
});

test("Test - Ignore a short name before trailing whitespace", () => {
    testUnexpectedResult(chrono, "Ask Mar\t\n", new Date(2024, 11, 15));
});

test("Test - Keep a month abbreviation before a spaced en dash", () => {
    testSingleCase(chrono, "Jan – Feb 2025", new Date(2024, 11, 15), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2025, 0, 1, 12));
        expect(result.end).toBeDate(new Date(2025, 1, 1, 12));
    });
});

test("Test - Month-Only Range expression", () => {
    testSingleCase(chrono, "From May to December", new Date(2023, 4 - 1, 9), (result) => {
        expect(result.start.get("year")).toBe(2023);
        expect(result.start.get("month")).toBe(5);
        expect(result.end.get("year")).toBe(2023);
        expect(result.end.get("month")).toBe(12);
    });

    testSingleCase(chrono, "From December to May", new Date(2023, 4 - 1, 9), (result) => {
        expect(result.start.get("year")).toBe(2022);
        expect(result.start.get("month")).toBe(12);
        expect(result.end.get("year")).toBe(2023);
        expect(result.end.get("month")).toBe(5);
    });

    testSingleCase(chrono, "From May to December, 2022", new Date(2023, 4 - 1, 9), (result) => {
        expect(result.start.get("year")).toBe(2022);
        expect(result.start.get("month")).toBe(5);
        expect(result.end.get("year")).toBe(2022);
        expect(result.end.get("month")).toBe(12);
    });

    testSingleCase(chrono, "From December to May 2022", new Date(2023, 4 - 1, 9), (result) => {
        expect(result.start.get("year")).toBe(2021);
        expect(result.start.get("month")).toBe(12);
        expect(result.end.get("year")).toBe(2022);
        expect(result.end.get("month")).toBe(5);
    });

    testSingleCase(chrono, "From December to May 2020", new Date(2023, 4 - 1, 9), (result) => {
        expect(result.start.get("year")).toBe(2019);
        expect(result.start.get("month")).toBe(12);
        expect(result.end.get("year")).toBe(2020);
        expect(result.end.get("month")).toBe(5);
    });

    testSingleCase(chrono, "From December to May 2025", new Date(2023, 4 - 1, 9), (result) => {
        expect(result.start.get("year")).toBe(2024);
        expect(result.start.get("month")).toBe(12);
        expect(result.end.get("year")).toBe(2025);
        expect(result.end.get("month")).toBe(5);
    });
});

test("Test - Month-Only Range expression with spaced hyphen", () => {
    testSingleCase(chrono, "November - December 2026", new Date(2026, 11 - 1, 17), (result) => {
        expect(result.text).toBe("November - December 2026");
        expect(result.start.get("year")).toBe(2026);
        expect(result.start.get("month")).toBe(11);
        expect(result.end.get("year")).toBe(2026);
        expect(result.end.get("month")).toBe(12);
    });
});

test("Test - Month-Only Range expression with spaced hyphen and short names", () => {
    testSingleCase(chrono, "Nov - Dec 2026", new Date(2026, 11 - 1, 17), (result) => {
        expect(result.text).toBe("Nov - Dec 2026");
        expect(result.start.get("year")).toBe(2026);
        expect(result.start.get("month")).toBe(11);
        expect(result.end.get("year")).toBe(2026);
        expect(result.end.get("month")).toBe(12);
    });
});

test("Test - Month-Only Range expression with spaced hyphen and no year", () => {
    testSingleCase(chrono, "January - March", new Date(2023, 4 - 1, 9), (result) => {
        expect(result.text).toBe("January - March");
        expect(result.start.get("year")).toBe(2023);
        expect(result.start.get("month")).toBe(1);
        expect(result.end.get("year")).toBe(2023);
        expect(result.end.get("month")).toBe(3);
    });
});

test("Test - Month-Only expression does not take a trailing comma", () => {
    testSingleCase(chrono, "We met in November, then again later", new Date(2026, 11 - 1, 17), (result) => {
        expect(result.index).toBe(10);
        expect(result.text).toBe("November");
        expect(result.start.get("month")).toBe(11);
    });
});

test("Test - Month-Only expression does not take a trailing 'of'", () => {
    testSingleCase(chrono, "in November of", new Date(2026, 11 - 1, 17), (result) => {
        expect(result.index).toBe(3);
        expect(result.text).toBe("November");
        expect(result.start.get("month")).toBe(11);
    });
});

test("Test - Month-Only expression does not take trailing whitespace", () => {
    testSingleCase(chrono, "November (2026)", new Date(2026, 11 - 1, 17), (result) => {
        expect(result.text).toBe("November");
        expect(result.start.get("month")).toBe(11);
    });
});

test("Test - Month with farward date option", () => {
    testSingleCase(chrono, "in December", new Date(2023, 4 - 1, 9), { forwardDate: true }, (result) => {
        expect(result.start.get("year")).toBe(2023);
        expect(result.start.get("month")).toBe(12);
    });

    testSingleCase(chrono, "in May", new Date(2023, 4 - 1, 9), { forwardDate: true }, (result) => {
        expect(result.start.get("year")).toBe(2023);
        expect(result.start.get("month")).toBe(5);
    });

    testSingleCase(chrono, "From May to December", new Date(2023, 4 - 1, 9), { forwardDate: true }, (result) => {
        expect(result.start.get("year")).toBe(2023);
        expect(result.start.get("month")).toBe(5);
        expect(result.end.get("year")).toBe(2023);
        expect(result.end.get("month")).toBe(12);
    });

    testSingleCase(chrono, "From December to May", new Date(2023, 4 - 1, 9), { forwardDate: true }, (result) => {
        expect(result.start.get("year")).toBe(2023);
        expect(result.start.get("month")).toBe(12);
        expect(result.end.get("year")).toBe(2024);
        expect(result.end.get("month")).toBe(5);
    });
});

test("Test - Month expression in context", function () {
    testSingleCase(chrono, "The date is Sep 2012 is the date", (result) => {
        expect(result.index).toBe(12);
        expect(result.text).toBe("Sep 2012");

        expect(result.start).not.toBeNull();
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(9);

        expect(result.start).toBeDate(new Date(2012, 9 - 1, 1, 12));
    });

    testSingleCase(chrono, "By Angie Mar November 2019", (result) => {
        expect(result.text).toBe("November 2019");

        expect(result.start).not.toBeNull();
        expect(result.start.get("year")).toBe(2019);
        expect(result.start.get("month")).toBe(11);

        expect(result.start).toBeDate(new Date(2019, 11 - 1, 1, 12));
    });
});

test("Test - Month slash expression", function () {
    testSingleCase(chrono, "9/2012", new Date(2012, 7, 10), (result) => {
        expect(result.start).not.toBeNull();
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(9);

        expect(result.index).toBe(0);
        expect(result.text).toBe("9/2012");

        expect(result.start).toBeDate(new Date(2012, 9 - 1, 1, 12));
    });

    testSingleCase(chrono, "09/2012", new Date(2012, 7, 10), (result) => {
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(9);

        expect(result.index).toBe(0);
        expect(result.text).toBe("09/2012");

        expect(result.start).toBeDate(new Date(2012, 9 - 1, 1, 12));
    });
});

test("Test - year 90's parsing", () => {
    testSingleCase(chrono, "Aug 96", new Date(2012, 7, 10), (result) => {
        expect(result.text).toBe("Aug 96");

        expect(result.start.get("year")).toBe(1996);
        expect(result.start.get("month")).toBe(8);
    });

    testSingleCase(chrono, "96 Aug 96", new Date(2012, 7, 10), (result) => {
        expect(result.text).toBe("Aug 96");

        expect(result.start.get("year")).toBe(1996);
        expect(result.start.get("month")).toBe(8);
    });
});

test("Test - Month should not have timezone", () => {
    testSingleCase(
        chrono,
        "People visiting Buñol towards the end of August get a good chance to participate in La Tomatina (under normal circumstances)",
        new Date(2012, 7, 10),
        (result) => {
            expect(result.index).toBe(34);
            expect(result.text).toBe("end of August");
            expect(result.start.get("year")).toBe(2012);
            expect(result.start.get("month")).toBe(8);
            expect(result.start.get("day")).toBe(31);
        }
    );
});

test("Test - End of named month", () => {
    testSingleCase(chrono, "end of July", new Date(2012, 7, 10), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 6, 31, 12));
    });

    testSingleCase(chrono, "last day of July", new Date(2012, 7, 10), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 6, 31, 12));
    });

    // Same year as "July" on its own, which is the coming July here
    testSingleCase(chrono, "end of July", new Date(2024, 0, 15), (result) => {
        expect(result.start).toBeDate(new Date(2024, 6, 31, 12));
    });

    testSingleCase(chrono, "end of February 2024", new Date(2023, 7, 10), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2024, 1, 29, 12));
    });

    testSingleCase(chrono, "end of October next year", new Date(2024, 7, 10), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2025, 9, 31, 12));
    });

    // forwardDate picks the year first, so February ends on the 28th or 29th of that year
    testSingleCase(chrono, "end of February", new Date(2024, 2, 15), { forwardDate: true }, (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2025, 1, 28, 12));
    });

    testSingleCase(chrono, "end of February", new Date(2023, 2, 15), { forwardDate: true }, (result) => {
        expect(result.start).toBeDate(new Date(2024, 1, 29, 12));
    });

    testSingleCase(chrono, "Wednesday, end of July", new Date(2024, 0, 15), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2024, 6, 31, 12));
    });

    // A stated day stays as it is, and "end of" is not taken into the result
    testSingleCase(chrono, "end of July 10th", new Date(2024, 7, 10), (result) => {
        expect(result.index).toBe(7);
        expect(result.text).toBe("July 10th");
        expect(result.start).toBeDate(new Date(2024, 6, 10, 12));
    });

    testSingleCase(chrono, "end of october 2032", new Date(2024, 7, 10), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2032, 9, 31, 12));
    });
});

test("Test - End of month in a range", () => {
    testSingleCase(chrono, "from July to end of August", new Date(2025, 0, 15), (result) => {
        expect(result.index).toBe(5);
        expect(result.text).toBe("July to end of August");
        expect(result.start).toBeDate(new Date(2025, 6, 1, 12));
        expect(result.end).toBeDate(new Date(2025, 7, 31, 12));
    });

    testSingleCase(chrono, "from June to end of August", new Date(2025, 0, 15), (result) => {
        expect(result.index).toBe(5);
        expect(result.text).toBe("June to end of August");
        expect(result.start).toBeDate(new Date(2025, 5, 1, 12));
        expect(result.end).toBeDate(new Date(2025, 7, 31, 12));
    });

    // The year comes from the other side, and 2028 is a leap year
    testSingleCase(chrono, "from end of February to March 10, 2028", new Date(2025, 0, 15), (result) => {
        expect(result.index).toBe(5);
        expect(result.text).toBe("end of February to March 10, 2028");
        expect(result.start).toBeDate(new Date(2028, 1, 29, 12));
        expect(result.end).toBeDate(new Date(2028, 2, 10, 12));
    });

    testSingleCase(chrono, "July 10 to end of August", new Date(2025, 0, 15), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2025, 6, 10, 12));
        expect(result.end).toBeDate(new Date(2025, 7, 31, 12));
    });
});

test("Test - Month only in different context", () => {
    testSingleCase(chrono.casual, "May", (result) => {
        expect(result.text).toContain("May");
    });

    testSingleCase(chrono.casual, "in May", (result) => {
        expect(result.text).toContain("May");
    });

    testUnexpectedResult(chrono.casual, "The mountain may not move");
    testUnexpectedResult(chrono.casual, "May not be correct");
});

test("Test - Year Month expression", () => {
    testSingleCase(chrono, "2024 Aug", new Date(2024, 1 - 1, 15), (result) => {
        expect(result.text).toBe("2024 Aug");
        expect(result.start.get("year")).toBe(2024);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(1);
        expect(result.start.isCertain("year")).toBe(true);
        expect(result.start.isCertain("month")).toBe(true);
        expect(result.start.isCertain("day")).toBe(false);
        expect(result.start).toBeDate(new Date(2024, 8 - 1, 1, 12));
    });

    testSingleCase(chrono, "2024 August", new Date(2024, 1 - 1, 15), (result) => {
        expect(result.text).toBe("2024 August");
        expect(result.start.get("year")).toBe(2024);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(1);
        expect(result.start.isCertain("year")).toBe(true);
        expect(result.start.isCertain("month")).toBe(true);
    });

    testSingleCase(chrono, "2024-Aug", new Date(2024, 1 - 1, 15), (result) => {
        expect(result.text).toBe("2024-Aug");
        expect(result.start.get("year")).toBe(2024);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(1);
        expect(result.start.isCertain("year")).toBe(true);
    });

    testSingleCase(chrono, "2012 January", new Date(2024, 1 - 1, 15), (result) => {
        expect(result.text).toBe("2012 January");
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(1);
        expect(result.start.get("day")).toBe(1);
        expect(result.start.isCertain("year")).toBe(true);
        expect(result.start.isCertain("month")).toBe(true);
        expect(result.start).toBeDate(new Date(2012, 1 - 1, 1, 12));
    });

    testSingleCase(chrono, "2023 Sept", (result) => {
        expect(result.text).toBe("2023 Sept");
        expect(result.start.get("year")).toBe(2023);
        expect(result.start.get("month")).toBe(9);
        expect(result.start.get("day")).toBe(1);
    });

    testSingleCase(chrono, "2024-August", (result) => {
        expect(result.text).toBe("2024-August");
        expect(result.start.get("year")).toBe(2024);
        expect(result.start.get("month")).toBe(8);
    });

    testSingleCase(chrono, "2024/August", (result) => {
        expect(result.text).toBe("2024/August");
        expect(result.start.get("year")).toBe(2024);
        expect(result.start.get("month")).toBe(8);
    });

    testSingleCase(chrono, "2024 AD August", (result) => {
        expect(result.text).toBe("2024 AD August");
        expect(result.start.get("year")).toBe(2024);
        expect(result.start.get("month")).toBe(8);
    });
});

test("Test - Year Month expression does not take the year of the date before it", () => {
    const parseTexts = (text: string) => chrono.parse(text).map((result) => result.text);

    expect(parseTexts("Released in May 2019, September sales were flat")).toEqual(["May 2019", "September"]);
    expect(parseTexts("May 5, 1970, September was cold")).toEqual(["May 5, 1970", "September"]);
    expect(parseTexts("5/12/2019, September was cold")).toEqual(["5/12/2019", "September"]);
});
