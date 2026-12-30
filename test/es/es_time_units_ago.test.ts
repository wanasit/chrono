import * as chrono from "../../src";
import { testSingleCase, testUnexpectedResult } from "../test_util";

test("Test - Single Expression", function () {
    testSingleCase(chrono.es, "hace 5 días, hicimos algo", new Date(2012, 7, 10), (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("hace 5 días");
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(5);

        expect(result.start).toBeDate(new Date(2012, 8 - 1, 5));
    });

    testSingleCase(chrono.es, "El correo llegó hace 15 minutos", new Date(2012, 7, 10, 12, 14), (result) => {
        expect(result.index).toBe(16);
        expect(result.text).toBe("hace 15 minutos");
        expect(result.start.get("hour")).toBe(11);
        expect(result.start.get("minute")).toBe(59);

        expect(result.start).toBeDate(new Date(2012, 7, 10, 11, 59));
    });

    testSingleCase(chrono.es, "Hace dos semanas", new Date(2012, 7, 20, 12, 14), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 7, 6, 12, 14));
    });

    testSingleCase(chrono.es, "hace un mes", new Date(2012, 7, 10, 12, 14), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 6, 10, 12, 14));
    });

    testSingleCase(chrono.es, "hace un año", new Date(2012, 7, 10, 12, 14), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2011, 7, 10, 12, 14));
    });
});

test("Test - Multiple time units", function () {
    testSingleCase(chrono.es, "hace 1 día 2 horas", new Date(2012, 7, 10, 12, 14), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 7, 9, 10, 14));
    });
});

test("Test - Strict mode", function () {
    testSingleCase(chrono.es.strict, "hace 2 horas", new Date(2012, 7, 10, 12, 14), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 10, 14));
    });
});

test("Test - Forward date option", function () {
    testSingleCase(chrono.es, "hace 3 días", new Date(2012, 7, 10, 12, 14), { forwardDate: true }, (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 7, 7, 12, 14));
    });
});

test("Test - Negative cases", function () {
    testUnexpectedResult(chrono.es, "hace calor");
    testUnexpectedResult(chrono.es, "hace mucho tiempo");
    testUnexpectedResult(chrono.es, "deshace 2 horas");
});
