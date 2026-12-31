import * as chrono from "../../src";
import { testSingleCase, testUnexpectedResult } from "../test_util";

test("Test - Next week, month and year", function () {
    testSingleCase(chrono.es, "Nos vemos la semana que viene", new Date(2016, 10 - 1, 1, 12), (result) => {
        expect(result.index).toBe(10);
        expect(result.text).toBe("la semana que viene");
        expect(result.start).toBeDate(new Date(2016, 10 - 1, 8, 12));
    });

    testSingleCase(chrono.es, "la próxima semana", new Date(2016, 10 - 1, 1, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2016, 10 - 1, 8, 12));
    });

    testSingleCase(chrono.es, "el mes que viene", new Date(2016, 10 - 1, 1, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2016, 11 - 1, 1, 12));
        expect(result.start.isCertain("month")).toBe(true);
        expect(result.start.isCertain("day")).toBe(false);
    });

    testSingleCase(chrono.es, "el proximo año", new Date(2016, 10 - 1, 1, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2017, 10 - 1, 1, 12));
        expect(result.start.isCertain("year")).toBe(true);
        expect(result.start.isCertain("month")).toBe(false);
    });
});

test("Test - Last week, month and year", function () {
    testSingleCase(chrono.es, "Llegó la semana pasada.", new Date(2016, 10 - 1, 10, 12), (result) => {
        expect(result.index).toBe(6);
        expect(result.text).toBe("la semana pasada");
        expect(result.start).toBeDate(new Date(2016, 10 - 1, 3, 12));
    });

    testSingleCase(chrono.es, "el pasado mes", new Date(2016, 10 - 1, 1, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2016, 9 - 1, 1, 12));
    });

    testSingleCase(chrono.es, "el año pasado", new Date(2016, 10 - 1, 1, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2015, 10 - 1, 1, 12));
    });
});

test("Test - Negative cases", function () {
    testUnexpectedResult(chrono.es, "la semana");
    testUnexpectedResult(chrono.es, "el mes que vimos");
    testUnexpectedResult(chrono.es, "papel mes pasado");
});
