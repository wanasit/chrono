import * as chrono from "../../src";
import { testSingleCase } from "../test_util";

// The reference date is Wednesday, 15 May 2024
test("Test - ES - Weekday followed by 'pasado'", function () {
    testSingleCase(chrono.es, "Lo vi el viernes pasado.", new Date(2024, 4, 15, 14, 30), (result) => {
        expect(result.index).toBe(9);
        expect(result.text).toBe("viernes pasado");

        expect(result.start.get("year")).toBe(2024);
        expect(result.start.get("month")).toBe(5);
        expect(result.start.get("day")).toBe(10);
        expect(result.start.get("weekday")).toBe(5);

        expect(result.start.isCertain("day")).toBe(false);
        expect(result.start.isCertain("weekday")).toBe(true);

        expect(result.start).toBeDate(new Date(2024, 4, 10, 12));
    });

    testSingleCase(chrono.es, "miércoles pasado", new Date(2024, 4, 15, 14, 30), (result) => {
        expect(result.text).toBe("miércoles pasado");
        expect(result.start).toBeDate(new Date(2024, 4, 8, 12));
    });
});

test("Test - ES - Weekday followed by 'pasado' stays in the past with forwardDate", function () {
    testSingleCase(chrono.es, "viernes pasado", new Date(2024, 4, 15, 14, 30), { forwardDate: true }, (result) => {
        expect(result.text).toBe("viernes pasado");
        expect(result.start).toBeDate(new Date(2024, 4, 10, 12));
    });
});

test("Test - ES - Weekday after 'pasado'", function () {
    testSingleCase(chrono.es, "pasado viernes", new Date(2024, 4, 15, 14, 30), (result) => {
        expect(result.text).toBe("pasado viernes");
        expect(result.start).toBeDate(new Date(2024, 4, 10, 12));
    });
});

test("Test - ES - Weekday with 'próximo'", function () {
    testSingleCase(chrono.es, "el viernes próximo", new Date(2024, 4, 15, 14, 30), (result) => {
        expect(result.index).toBe(3);
        expect(result.text).toBe("viernes próximo");
        expect(result.start).toBeDate(new Date(2024, 4, 24, 12));
    });

    testSingleCase(chrono.es, "el próximo viernes", new Date(2024, 4, 15, 14, 30), (result) => {
        expect(result.index).toBe(3);
        expect(result.text).toBe("próximo viernes");
        expect(result.start).toBeDate(new Date(2024, 4, 24, 12));
    });
});

test("Test - ES - Weekday with 'este'", function () {
    testSingleCase(chrono.es, "este viernes", new Date(2024, 4, 15, 14, 30), (result) => {
        expect(result.text).toBe("este viernes");
        expect(result.start).toBeDate(new Date(2024, 4, 17, 12));
    });
});

test("Test - ES - Weekday before 'pasado mañana'", function () {
    const results = chrono.es.parse("el viernes, pasado mañana", new Date(2024, 4, 15, 14, 30));
    expect(results[0].start).toBeDate(new Date(2024, 4, 17, 12));

    const resultsWithoutComma = chrono.es.parse("el viernes pasado mañana", new Date(2024, 4, 15, 14, 30));
    expect(resultsWithoutComma[0].start.get("day")).toBe(17);
});
