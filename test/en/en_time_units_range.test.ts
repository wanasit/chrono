import * as chrono from "../../src";
import ENTimeUnitRangeParser from "../../src/locales/en/parsers/ENTimeUnitRangeParser";
import { testSingleCase, testUnexpectedResult } from "../test_util";

test("Both ends of a minute range are relative to the same reference", () => {
    const refDate = new Date(2024, 0, 1, 17, 39);
    testSingleCase(chrono, "I'll be ready in 5 to 10 minutes.", refDate, (result) => {
        expect(result.index).toBe(14);
        expect(result.text).toBe("in 5 to 10 minutes");
        expect(result.start).toBeDate(new Date(2024, 0, 1, 17, 44));
        expect(result.end).toBeDate(new Date(2024, 0, 1, 17, 49));
    });
});

test("Strict relative ranges can cross midnight", () => {
    const refDate = new Date(2024, 0, 1, 22, 30);
    testSingleCase(chrono.strict, "in one to three hours", refDate, (result) => {
        expect(result.text).toBe("in one to three hours");
        expect(result.start).toBeDate(new Date(2024, 0, 1, 23, 30));
        expect(result.end).toBeDate(new Date(2024, 0, 2, 1, 30));
    });
});

test("Casual relative ranges accept abbreviated units", () => {
    const refDate = new Date(2024, 0, 1, 12, 30);
    testSingleCase(chrono, "in 2 to 4 mins", refDate, (result) => {
        expect(result.text).toBe("in 2 to 4 mins");
        expect(result.start).toBeDate(new Date(2024, 0, 1, 12, 32));
        expect(result.end).toBeDate(new Date(2024, 0, 1, 12, 34));
    });
});

test("The relative range parser does not create backwards intervals", () => {
    const parser = new chrono.Chrono({ parsers: [new ENTimeUnitRangeParser(false)], refiners: [] });
    testUnexpectedResult(parser, "in 10 to 5 minutes", new Date(2024, 0, 1, 12, 30));
});

test("Strict relative ranges require a full unit name", () => {
    const parser = new chrono.Chrono({ parsers: [new ENTimeUnitRangeParser(true)], refiners: [] });
    testUnexpectedResult(parser, "in 2 to 4 mins", new Date(2024, 0, 1, 12, 30));
});
