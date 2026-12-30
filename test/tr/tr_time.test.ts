import * as chrono from "../../src/locales/tr";
import { testSingleCase, testUnexpectedResult } from "../test_util";

test("Test - Clock times", function () {
    testSingleCase(chrono, "saat 15", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("saat 15");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 15, 0));
    });

    testSingleCase(chrono, "saat 9.30", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("saat 9.30");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 9, 30));
    });

    testSingleCase(chrono, "14:45", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("14:45");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 14, 45));
    });

    testSingleCase(chrono, "saat 9 buçukta", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("saat 9 buçukta");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 9, 30));
    });
});

test("Test - Parts of the day", function () {
    testSingleCase(chrono, "akşam 7'de", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("akşam 7'de");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 19, 0));
    });

    testSingleCase(chrono, "öğleden sonra 3'te", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("öğleden sonra 3'te");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 15, 0));
    });

    testSingleCase(chrono, "gece 11'de", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("gece 11'de");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 23, 0));
    });

    testSingleCase(chrono, "bu akşam", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("bu akşam");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 20, 0));
    });

    testSingleCase(chrono, "sabah", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("sabah");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 6, 0));
    });
});

test("Test - Date and time", function () {
    testSingleCase(chrono, "5 Ocak'ta saat 9 buçukta", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("5 Ocak'ta saat 9 buçukta");
        expect(result.start).toBeDate(new Date(2027, 0, 5, 9, 30));
    });
});

test("Test - Numbers that are not times", function () {
    testUnexpectedResult(chrono, "250 ekmek aldı");

    testUnexpectedResult(chrono, "fiyatı 14.50 lira");

    testUnexpectedResult(chrono, "24:00 adet");

    testUnexpectedResult(chrono, "günlük 3 öğün");

    testUnexpectedResult(chrono, "saatlerce bekledim");
});

test("Test - Written hours", function () {
    testSingleCase(chrono, "akşam yedide", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("akşam yedide");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 19, 0));
    });

    testSingleCase(chrono, "saat üçte", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("saat üçte");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 3, 0));
    });

    testSingleCase(chrono, "saat on bir", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("saat on bir");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 11, 0));
    });
});

test("Test - Quarter past and quarter to", function () {
    testSingleCase(chrono, "saat 3'ü çeyrek geçe", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("saat 3'ü çeyrek geçe");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 3, 15));
    });

    testSingleCase(chrono, "saat 4'e çeyrek kala", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("saat 4'e çeyrek kala");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 3, 45));
    });

    testSingleCase(chrono, "saat dörde on kala", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("saat dörde on kala");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 3, 50));
    });
});

test("Test - Range and midnight", function () {
    testSingleCase(chrono, "yarın saat 10 ile 12 arası", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("yarın saat 10 ile 12");
        expect(result.start).toBeDate(new Date(2026, 11, 27, 10, 0));
        expect(result.end).toBeDate(new Date(2026, 11, 27, 12, 0));
    });

    testSingleCase(chrono, "gece yarısı", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("gece yarısı");
        expect(result.start).toBeDate(new Date(2026, 11, 27, 0, 0));
    });

    testSingleCase(chrono, "cumartesi akşamı", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("cumartesi akşamı");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 20, 0));
    });
});

test("Test - A count after a part of the day is not an hour", function () {
    testSingleCase(chrono, "akşam 2 ekmek aldı", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("akşam");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 20, 0));
    });

    testSingleCase(chrono, "sabah 5 kişi geldi", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("sabah");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 6, 0));
    });

    testSingleCase(chrono, "akşam bir şeyler yeriz", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("akşam");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 20, 0));
    });
});

test("Test - Strict mode leaves casual words alone", function () {
    testUnexpectedResult(chrono.strict, "akşam");

    testUnexpectedResult(chrono.strict, "yarın");

    testUnexpectedResult(chrono.strict, "haftaya");

    testSingleCase(chrono.strict, "saat 15", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.start).toBeDate(new Date(2026, 11, 26, 15, 0));
    });
});
