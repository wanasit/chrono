import * as chrono from "../../src/locales/tr";
import { testSingleCase, testUnexpectedResult } from "../test_util";

test("Test - Day and month", function () {
    testSingleCase(chrono, "5 Ocak", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("5 Ocak");
        expect(result.start).toBeDate(new Date(2027, 0, 5, 12, 0));
    });

    testSingleCase(chrono, "5 Ocak 2027", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("5 Ocak 2027");
        expect(result.start).toBeDate(new Date(2027, 0, 5, 12, 0));
    });

    testSingleCase(chrono, "5 Ocak'ta", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("5 Ocak'ta");
        expect(result.start).toBeDate(new Date(2027, 0, 5, 12, 0));
    });

    testSingleCase(chrono, "3 Mayıs 2027", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("3 Mayıs 2027");
        expect(result.start).toBeDate(new Date(2027, 4, 3, 12, 0));
    });

    testSingleCase(chrono, "1 EKİM 2027", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("1 EKİM 2027");
        expect(result.start).toBeDate(new Date(2027, 9, 1, 12, 0));
    });

    testSingleCase(chrono, "20 Aralık'a", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("20 Aralık'a");
        expect(result.start).toBeDate(new Date(2026, 11, 20, 12, 0));
    });
});

test("Test - Range", function () {
    testSingleCase(chrono, "5-7 Ocak 2027", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("5-7 Ocak 2027");
        expect(result.start).toBeDate(new Date(2027, 0, 5, 12, 0));
        expect(result.end).toBeDate(new Date(2027, 0, 7, 12, 0));
    });
});

test("Test - Numeric date", function () {
    testSingleCase(chrono, "05.01.2027", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("05.01.2027");
        expect(result.start).toBeDate(new Date(2027, 0, 5, 12, 0));
    });
});

test("Test - Not a date", function () {
    testUnexpectedResult(chrono, "sürüm 2.10");

    testUnexpectedResult(chrono, "45 Ocak");
});

test("Test - Weekday written after the date", function () {
    testSingleCase(chrono, "5 Ocak Salı", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("5 Ocak Salı");
        expect(result.start).toBeDate(new Date(2027, 0, 5, 12, 0));
    });

    testSingleCase(chrono, "5 Ocak Salı günü saat 10'da", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("5 Ocak Salı günü saat 10'da");
        expect(result.start).toBeDate(new Date(2027, 0, 5, 10, 0));
    });
});

test("Test - Day of a month", function () {
    testSingleCase(chrono, "ayın 15'inde", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("ayın 15'inde");
        expect(result.start).toBeDate(new Date(2026, 11, 15, 12, 0));
    });

    testSingleCase(chrono, "gelecek ayın 3'ü", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("gelecek ayın 3'ü");
        expect(result.start).toBeDate(new Date(2027, 0, 3, 12, 0));
    });

    testSingleCase(chrono, "Ocak ayının 5'inde", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("Ocak ayının 5'inde");
        expect(result.start).toBeDate(new Date(2027, 0, 5, 12, 0));
    });
});

test("Test - Month without a day", function () {
    testSingleCase(chrono, "Ocak 2027", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("Ocak 2027");
        expect(result.start).toBeDate(new Date(2027, 0, 1, 12, 0));
    });

    testSingleCase(chrono, "mart ayında", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("mart ayında");
        expect(result.start).toBeDate(new Date(2027, 2, 1, 12, 0));
    });
});
