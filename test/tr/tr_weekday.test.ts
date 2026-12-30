import * as chrono from "../../src/locales/tr";
import { testSingleCase, testUnexpectedResult } from "../test_util";

test("Test - Weekday", function () {
    testSingleCase(chrono, "cuma", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("cuma");
        expect(result.start).toBeDate(new Date(2026, 11, 25, 12, 0));
    });

    testSingleCase(chrono, "salı", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("salı");
        expect(result.start).toBeDate(new Date(2026, 11, 29, 12, 0));
    });

    testSingleCase(chrono, "cuma günü", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("cuma günü");
        expect(result.start).toBeDate(new Date(2026, 11, 25, 12, 0));
    });

    testSingleCase(chrono, "Cumaya kadar", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("Cumaya");
        expect(result.start).toBeDate(new Date(2026, 11, 25, 12, 0));
    });
});

test("Test - Modifiers", function () {
    testSingleCase(chrono, "gelecek pazartesi", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("gelecek pazartesi");
        expect(result.start).toBeDate(new Date(2026, 11, 28, 12, 0));
    });

    testSingleCase(chrono, "geçen perşembe", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("geçen perşembe");
        expect(result.start).toBeDate(new Date(2026, 11, 24, 12, 0));
    });

    testSingleCase(chrono, "haftaya salı", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("haftaya salı");
        expect(result.start).toBeDate(new Date(2026, 11, 29, 12, 0));
    });

    testSingleCase(chrono, "önümüzdeki cuma", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("önümüzdeki cuma");
        expect(result.start).toBeDate(new Date(2027, 0, 1, 12, 0));
    });
});

test("Test - With time", function () {
    testSingleCase(chrono, "haftaya salı saat 14.30", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("haftaya salı saat 14.30");
        expect(result.start).toBeDate(new Date(2026, 11, 29, 14, 30));
    });

    testSingleCase(chrono, "pazartesi 14:00 - 15:00", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("pazartesi 14:00 - 15:00");
        expect(result.start).toBeDate(new Date(2026, 11, 28, 14, 0));
        expect(result.end).toBeDate(new Date(2026, 11, 28, 15, 0));
    });
});

test("Test - Not a weekday", function () {
    testUnexpectedResult(chrono, "pazarlık yaptık");

    testUnexpectedResult(chrono, "salıncak aldım");
});

test("Test - Weekday of another week", function () {
    testSingleCase(chrono, "geçen hafta salı", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("geçen hafta salı");
        expect(result.start).toBeDate(new Date(2026, 11, 15, 12, 0));
    });

    testSingleCase(chrono, "gelecek hafta cuma", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("gelecek hafta cuma");
        expect(result.start).toBeDate(new Date(2027, 0, 1, 12, 0));
    });

    testSingleCase(chrono, "bu hafta pazartesi", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("bu hafta pazartesi");
        expect(result.start).toBeDate(new Date(2026, 11, 21, 12, 0));
    });
});

test("Test - From one weekday to another", function () {
    testSingleCase(chrono, "pazartesiden cumaya", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("pazartesiden cumaya");
        expect(result.start).toBeDate(new Date(2026, 11, 28, 12, 0));
        expect(result.end).toBeDate(new Date(2027, 0, 1, 12, 0));
    });
});
