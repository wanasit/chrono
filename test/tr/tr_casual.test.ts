import * as chrono from "../../src/locales/tr";
import { testSingleCase } from "../test_util";

test("Test - Relative day words", function () {
    testSingleCase(chrono, "bugün", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("bugün");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 12, 0));
    });

    testSingleCase(chrono, "yarın", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("yarın");
        expect(result.start).toBeDate(new Date(2026, 11, 27, 12, 0));
    });

    testSingleCase(chrono, "dün", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("dün");
        expect(result.start).toBeDate(new Date(2026, 11, 25, 12, 0));
    });

    testSingleCase(chrono, "yarından sonra", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("yarından sonra");
        expect(result.start).toBeDate(new Date(2026, 11, 28, 12, 0));
    });

    testSingleCase(chrono, "öbür gün", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("öbür gün");
        expect(result.start).toBeDate(new Date(2026, 11, 28, 12, 0));
    });

    testSingleCase(chrono, "evvelsi gün", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("evvelsi gün");
        expect(result.start).toBeDate(new Date(2026, 11, 24, 12, 0));
    });

    testSingleCase(chrono, "şimdi", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("şimdi");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 12, 0));
    });
});

test("Test - Upper case with Turkish i", function () {
    testSingleCase(chrono, "YARIN", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("YARIN");
        expect(result.start).toBeDate(new Date(2026, 11, 27, 12, 0));
    });

    testSingleCase(chrono, "Şimdi", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("Şimdi");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 12, 0));
    });
});

test("Test - Inside a sentence", function () {
    testSingleCase(chrono, "Paketi yarın getiririm", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.index).toBe(7);
        expect(result.text).toBe("yarın");
        expect(result.start).toBeDate(new Date(2026, 11, 27, 12, 0));
    });
});

test("Test - With a part of the day", function () {
    testSingleCase(chrono, "yarın sabah", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("yarın sabah");
        expect(result.start).toBeDate(new Date(2026, 11, 27, 6, 0));
    });

    testSingleCase(chrono, "dün gece", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("dün gece");
        expect(result.start).toBeDate(new Date(2026, 11, 25, 22, 0));
    });

    testSingleCase(chrono, "yarın akşam 7'de", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("yarın akşam 7'de");
        expect(result.start).toBeDate(new Date(2026, 11, 27, 19, 0));
    });
});

test("Test - With the ki suffix", function () {
    testSingleCase(chrono, "yarınki toplantı", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("yarınki");
        expect(result.start).toBeDate(new Date(2026, 11, 27, 12, 0));
    });

    testSingleCase(chrono, "bugünkü", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("bugünkü");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 12, 0));
    });
});

test("Test - Forward dates only", function () {
    testSingleCase(chrono, "cuma", new Date(2026, 11, 26, 12, 0), { forwardDate: true }, (result) => {
        expect(result.text).toBe("cuma");
        expect(result.start).toBeDate(new Date(2027, 0, 1, 12, 0));
    });

    testSingleCase(chrono, "5 Ocak", new Date(2026, 11, 26, 12, 0), { forwardDate: true }, (result) => {
        expect(result.text).toBe("5 Ocak");
        expect(result.start).toBeDate(new Date(2027, 0, 5, 12, 0));
    });
});

test("Test - Forward dates with a day of month", function () {
    testSingleCase(chrono, "ayın 15'inde", new Date(2026, 11, 26, 12, 0), { forwardDate: true }, (result) => {
        expect(result.text).toBe("ayın 15'inde");
        expect(result.start).toBeDate(new Date(2027, 0, 15, 12, 0));
    });
});
