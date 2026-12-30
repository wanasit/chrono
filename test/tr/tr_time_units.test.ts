import * as chrono from "../../src/locales/tr";
import { testSingleCase, testUnexpectedResult } from "../test_util";

test("Test - Later", function () {
    testSingleCase(chrono, "3 gün sonra", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("3 gün sonra");
        expect(result.start).toBeDate(new Date(2026, 11, 29, 12, 0));
    });

    testSingleCase(chrono, "yarım saat içinde", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("yarım saat içinde");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 12, 30));
    });

    testSingleCase(chrono, "15 dakika sonra", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("15 dakika sonra");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 12, 15));
    });

    testSingleCase(chrono, "1 yıl 2 ay sonra", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("1 yıl 2 ay sonra");
        expect(result.start).toBeDate(new Date(2028, 1, 26, 12, 0));
    });

    testSingleCase(chrono, "İKİ GÜN SONRA", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("İKİ GÜN SONRA");
        expect(result.start).toBeDate(new Date(2026, 11, 28, 12, 0));
    });
});

test("Test - Earlier", function () {
    testSingleCase(chrono, "iki hafta önce", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("iki hafta önce");
        expect(result.start).toBeDate(new Date(2026, 11, 12, 12, 0));
    });

    testSingleCase(chrono, "3 saat önce", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("3 saat önce");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 9, 0));
    });
});

test("Test - Relative unit", function () {
    testSingleCase(chrono, "haftaya", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("haftaya");
        expect(result.start).toBeDate(new Date(2027, 0, 2, 12, 0));
    });

    testSingleCase(chrono, "gelecek ay", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("gelecek ay");
        expect(result.start).toBeDate(new Date(2027, 0, 26, 12, 0));
    });

    testSingleCase(chrono, "geçen yıl", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("geçen yıl");
        expect(result.start).toBeDate(new Date(2025, 11, 26, 12, 0));
    });

    testSingleCase(chrono, "seneye", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("seneye");
        expect(result.start).toBeDate(new Date(2027, 11, 26, 12, 0));
    });
});

test("Test - A span without direction is not a date", function () {
    testUnexpectedResult(chrono, "3 aylık");

    testUnexpectedResult(chrono, "iki gün sürdü");
});

test("Test - Compound numbers", function () {
    testSingleCase(chrono, "yirmi beş dakika sonra", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("yirmi beş dakika sonra");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 12, 25));
    });

    testSingleCase(chrono, "bir buçuk saat sonra", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("bir buçuk saat sonra");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 13, 30));
    });

    testSingleCase(chrono, "2 gün evvel", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("2 gün evvel");
        expect(result.start).toBeDate(new Date(2026, 11, 24, 12, 0));
    });

    testSingleCase(chrono, "bu hafta", new Date(2026, 11, 26, 12, 0), (result) => {
        expect(result.text).toBe("bu hafta");
        expect(result.start).toBeDate(new Date(2026, 11, 26, 12, 0));
    });
});
