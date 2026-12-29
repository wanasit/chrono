import * as chrono from "../../src/";
import { testSingleCase } from "../test_util";

test("Test - Single Expression", function () {
    testSingleCase(chrono, "Let's finish this before this 2013-2-7.", new Date(2012, 7, 8), (result) => {
        expect(result.start).not.toBeNull();
        expect(result.start.get("year")).toBe(2013);
        expect(result.start.get("month")).toBe(2);
        expect(result.start.get("day")).toBe(7);

        const resultDate = result.start.date();
        const expectDate = new Date(2013, 1, 7, 12);
        expect(expectDate.getTime()).toBeCloseTo(resultDate.getTime());
    });

    testSingleCase(chrono, "1994-11-05T08:15:30-05:30", new Date(2012, 7, 8), (result) => {
        expect(result.start).not.toBeNull();
        expect(result.start.get("year")).toBe(1994);
        expect(result.start.get("month")).toBe(11);
        expect(result.start.get("day")).toBe(5);
        expect(result.start.get("hour")).toBe(8);
        expect(result.start.get("minute")).toBe(15);
        expect(result.start.get("second")).toBe(30);
        expect(result.start.get("timezoneOffset")).toBe(-330);
        expect(result.text).toBe("1994-11-05T08:15:30-05:30");

        expect(result.start).toBeDate(new Date(784043130000));
    });

    testSingleCase(chrono, "1994-11-05T13:15:30Z", new Date(2012, 7, 8), (result) => {
        expect(result.start).not.toBeNull();
        expect(result.start.get("year")).toBe(1994);
        expect(result.start.get("month")).toBe(11);
        expect(result.start.get("day")).toBe(5);
        expect(result.start.get("hour")).toBe(13);
        expect(result.start.get("minute")).toBe(15);
        expect(result.start.get("second")).toBe(30);
        expect(result.start.get("timezoneOffset")).toBe(0);
        expect(result.text).toBe("1994-11-05T13:15:30Z");

        expect(result.start).toBeDate(new Date(784041330000));
    });

    testSingleCase(chrono, "1994-11-05T13:15:30Z", new Date(2012, 7, 8), (result) => {
        expect(result.start).not.toBeNull();
        expect(result.start.get("year")).toBe(1994);
        expect(result.start.get("month")).toBe(11);
        expect(result.start.get("day")).toBe(5);
        expect(result.start.get("hour")).toBe(13);
        expect(result.start.get("minute")).toBe(15);
        expect(result.start.get("second")).toBe(30);
        expect(result.start.get("timezoneOffset")).toBe(0);
        expect(result.text).toBe("1994-11-05T13:15:30Z");

        expect(result.start).toBeDate(new Date(784041330000));
    });

    testSingleCase(chrono, "- 1994-11-05T13:15:30Z", new Date(2012, 7, 8), (result) => {
        expect(result.start).not.toBeNull();
        expect(result.start.get("year")).toBe(1994);
        expect(result.start.get("month")).toBe(11);
        expect(result.start.get("day")).toBe(5);
        expect(result.start.get("hour")).toBe(13);
        expect(result.start.get("minute")).toBe(15);
        expect(result.start.get("second")).toBe(30);
        expect(result.start.get("timezoneOffset")).toBe(0);

        expect(result.index).toBe(2);
        expect(result.text).toBe("1994-11-05T13:15:30Z");

        expect(result.start).toBeDate(new Date(784041330000));
    });

    testSingleCase(chrono.strict, "2016-05-07T23:45:00.487+01:00", new Date(2012, 7, 8), (result) => {
        expect(result.start).not.toBeNull();
        expect(result.start.get("year")).toBe(2016);
        expect(result.start.get("month")).toBe(5);
        expect(result.start.get("day")).toBe(7);
        expect(result.start.get("hour")).toBe(23);
        expect(result.start.get("minute")).toBe(45);
        expect(result.start.get("second")).toBe(0);
        expect(result.start.get("timezoneOffset")).toBe(60);

        expect(result.text).toBe("2016-05-07T23:45:00.487+01:00");

        expect(result.start).toBeDate(new Date(1462661100487));
    });
});

test("Test - Single Expression with local timezeon", function () {
    testSingleCase(chrono, "1994-11-05T13:15:30", new Date(2012, 7, 8), (result) => {
        expect(result.text).toBe("1994-11-05T13:15:30");
        expect(result.start.get("year")).toBe(1994);
        expect(result.start.get("month")).toBe(11);
        expect(result.start.get("day")).toBe(5);
        expect(result.start.get("hour")).toBe(13);
        expect(result.start.get("minute")).toBe(15);
        expect(result.start.get("second")).toBe(30);
        expect(result.start.get("millisecond")).toBe(0);

        expect(result.start.isCertain("timezoneOffset")).toBe(false);
        expect(result.start).toBeDate(new Date("1994-11-05T13:15:30"));
    });

    testSingleCase(chrono, "2015-07-31T12:00:00", new Date(2012, 7, 8), (result) => {
        expect(result.text).toBe("2015-07-31T12:00:00");
        expect(result.start.get("year")).toBe(2015);
        expect(result.start.get("month")).toBe(7);
        expect(result.start.get("day")).toBe(31);
        expect(result.start.get("hour")).toBe(12);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start.get("second")).toBe(0);
        expect(result.start.get("millisecond")).toBe(0);

        expect(result.start.isCertain("timezoneOffset")).toBe(false);
        expect(result.start).toBeDate(new Date("2015-07-31T12:00:00"));
    });
});

test("Test - ISO 8601 with 6 fractional-second digits and a positive offset", function () {
    testSingleCase(chrono, "2024-03-10T10:00:00.123456+05:30", new Date(2012, 7, 8), (result) => {
        expect(result.text).toBe("2024-03-10T10:00:00.123456+05:30");
        expect(result.start.get("second")).toBe(0);
        expect(result.start.get("millisecond")).toBe(123);
        expect(result.start.isCertain("timezoneOffset")).toBe(true);
        expect(result.start).toBeDate(new Date("2024-03-10T04:30:00.123Z"));
    });
});

test("Test - ISO 8601 with 5 fractional-second digits and a negative offset", function () {
    testSingleCase(chrono, "2024-03-10T10:00:00.12345-05:00", new Date(2012, 7, 8), (result) => {
        expect(result.text).toBe("2024-03-10T10:00:00.12345-05:00");
        expect(result.start.get("second")).toBe(0);
        expect(result.start.get("millisecond")).toBe(123);
        expect(result.start.isCertain("timezoneOffset")).toBe(true);
        expect(result.start).toBeDate(new Date("2024-03-10T15:00:00.123Z"));
    });
});

test("Test - ISO 8601 with 9 fractional-second digits and Z", function () {
    testSingleCase(chrono, "2024-03-10T10:00:00.123456789Z", new Date(2012, 7, 8), (result) => {
        expect(result.text).toBe("2024-03-10T10:00:00.123456789Z");
        expect(result.start.get("second")).toBe(0);
        expect(result.start.get("millisecond")).toBe(123);
        expect(result.start.isCertain("timezoneOffset")).toBe(true);
        expect(result.start).toBeDate(new Date("2024-03-10T10:00:00.123Z"));
    });
});

test("Test - ISO 8601 with negative zero-hour offset (-00:30)", function () {
    testSingleCase(chrono, "2026-01-01T12:00:00-00:30", new Date(2012, 7, 8), (result) => {
        expect(result.text).toBe("2026-01-01T12:00:00-00:30");
        expect(result.start.isCertain("timezoneOffset")).toBe(true);
        expect(result.start.get("timezoneOffset")).toBe(-30);
        expect(result.start).toBeDate(new Date("2026-01-01T12:30:00.000Z"));
    });
});

test("Test - ISO 8601 with negative zero offset (-00:00)", function () {
    testSingleCase(chrono, "2026-01-01T12:00:00-00:00", new Date(2012, 7, 8), (result) => {
        expect(result.text).toBe("2026-01-01T12:00:00-00:00");
        expect(result.start.isCertain("timezoneOffset")).toBe(true);
        expect(result.start.get("timezoneOffset")).toBe(0);
        expect(result.start).toBeDate(new Date("2026-01-01T12:00:00.000Z"));
    });
});

test("Test - ISO 8601 with an offset beyond 14 hours disregards the offset", function () {
    testSingleCase(chrono, "2026-01-15T10:00:00+25:00", new Date(2012, 7, 8), (result) => {
        expect(result.text).toBe("2026-01-15T10:00:00+25:00");
        expect(result.start.isCertain("timezoneOffset")).toBe(false);
        expect(result.start).toBeDate(new Date("2026-01-15T10:00:00"));
    });
});

test("Test - ISO 8601 with an offset minute of 60 disregards the offset", function () {
    testSingleCase(chrono, "2026-01-15T10:00:00+10:60", new Date(2012, 7, 8), (result) => {
        expect(result.text).toBe("2026-01-15T10:00:00+10:60");
        expect(result.start.isCertain("timezoneOffset")).toBe(false);
        expect(result.start).toBeDate(new Date("2026-01-15T10:00:00"));
    });
});

test("Test - Time with a suffix offset minute of 60 disregards the offset", function () {
    testSingleCase(chrono, "10:00+10:60", new Date(2012, 7, 8), (result) => {
        expect(result.text).toBe("10:00");
        expect(result.start.isCertain("timezoneOffset")).toBe(false);
    });
});

test("Test - ISO 8601 with the maximum +14:00 offset", function () {
    testSingleCase(chrono, "2026-01-15T10:00:00+14:00", new Date(2012, 7, 8), (result) => {
        expect(result.text).toBe("2026-01-15T10:00:00+14:00");
        expect(result.start.get("timezoneOffset")).toBe(14 * 60);
        expect(result.start).toBeDate(new Date("2026-01-14T20:00:00.000Z"));
    });
});
