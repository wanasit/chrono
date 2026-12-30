import * as chrono from "../../src";
import { testSingleCase, testUnexpectedResult } from "../test_util";

test("Test - Weekday abbreviation", () => {
    testSingleCase(chrono.pt, "na ter, às 10:00", new Date(2012, 7, 9), (result) => {
        expect(result.index).toBe(3);
        expect(result.text).toBe("ter, às 10:00");
        expect(result.start.get("weekday")).toBe(2);
        expect(result.start.get("hour")).toBe(10);
    });
});

test("Test - Weekday abbreviation at the start of 'terá' is not a weekday", () => {
    testSingleCase(chrono.pt, "A reunião terá lugar amanhã", new Date(2012, 7, 9), (result) => {
        expect(result.index).toBe(21);
        expect(result.text).toBe("amanhã");
        expect(result.start).toBeDate(new Date(2012, 7, 10));
    });
});

test("Test - Weekday abbreviation at the start of 'TERÃO' is not a weekday", () => {
    testUnexpectedResult(chrono.pt, "TERÃO DIREITO", new Date(2012, 7, 9));
});

test("Test - Weekday abbreviation at the start of 'domínio' is not a weekday", () => {
    testUnexpectedResult(chrono.pt, "nome de domínio", new Date(2012, 7, 9));
});

test("Test - Weekday abbreviation at the start of 'terço' is not a weekday", () => {
    testUnexpectedResult(chrono.pt, "um terço do valor", new Date(2012, 7, 9));
});

test("Test - Weekday abbreviation at the end of 'caráter' is not a weekday", () => {
    testUnexpectedResult(chrono.pt, "em caráter urgente", new Date(2012, 7, 9));
});

test("Test - Plural of 'terça-feira'", () => {
    testSingleCase(chrono.pt, "às terças-feiras", new Date(2012, 7, 9), (result) => {
        expect(result.index).toBe(3);
        expect(result.text).toBe("terças-feiras");
        expect(result.start.get("weekday")).toBe(2);
    });
});
