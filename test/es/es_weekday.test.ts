import * as chrono from "../../src";
import { testSingleCase, testUnexpectedResult } from "../test_util";

test("Test - Simple Weekday Expression", () => {
    testSingleCase(chrono.es, "el martes", new Date(2012, 7, 9), (result) => {
        expect(result.index).toBe(3);
        expect(result.text).toBe("martes");
        expect(result.start.get("weekday")).toBe(2);
    });
});

test("Test - Weekday abbreviation followed by an accented letter is not a weekday", () => {
    testUnexpectedResult(chrono.es, "vuelo doméstico", new Date(2012, 7, 9));
});

test("Test - Weekday abbreviation at the start of 'marítimo' is not a weekday", () => {
    testUnexpectedResult(chrono.es, "transporte marítimo", new Date(2012, 7, 9));
});

test("Test - Weekday abbreviation at the start of 'lunático' is not a weekday", () => {
    testUnexpectedResult(chrono.es, "un lunático", new Date(2012, 7, 9));
});
