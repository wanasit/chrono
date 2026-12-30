import * as chrono from "../../src/locales/sv";
import { testSingleCase, testUnexpectedResult } from "../test_util";

test("Test - Single Expression", function () {
    testSingleCase(chrono, "idag", new Date(2012, 7, 10), (result) => {
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(10);
    });

    testSingleCase(chrono, "imorgon", new Date(2012, 7, 10), (result) => {
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(11);
    });

    testSingleCase(chrono, "övermorgon", new Date(2012, 7, 31), (result) => {
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(9);
        expect(result.start.get("day")).toBe(2);
    });

    testSingleCase(chrono, "Vi ses i övermorgon", new Date(2012, 7, 10), (result) => {
        expect(result.text).toBe("övermorgon");
        expect(result.start.get("day")).toBe(12);
    });

    testSingleCase(chrono, "igår", new Date(2012, 7, 10), (result) => {
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(9);
    });

    testSingleCase(chrono, "förrgår", new Date(2012, 7, 10), (result) => {
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(8);
    });
});

test('Test - Day before yesterday with "i"', function () {
    testSingleCase(chrono, "i förrgår", new Date(2012, 7, 10), (result) => {
        expect(result.start.get("day")).toBe(8);
    });

    testSingleCase(chrono, "iförrgår", new Date(2012, 7, 10), (result) => {
        expect(result.start.get("day")).toBe(8);
    });

    testSingleCase(chrono, "i  förrgår", new Date(2012, 7, 10), (result) => {
        expect(result.start.get("day")).toBe(8);
    });
});

test("Test - Combined Expression", function () {
    testSingleCase(chrono, "idag på morgonen", new Date(2012, 7, 10), (result) => {
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(10);
        expect(result.start.get("hour")).toBe(6);
    });

    testSingleCase(chrono, "idag på förmiddagen", new Date(2012, 7, 10), (result) => {
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(10);
        expect(result.start.get("hour")).toBe(9);
    });

    testSingleCase(chrono, "idag på middagen", new Date(2012, 7, 10), (result) => {
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(10);
        expect(result.start.get("hour")).toBe(12);
    });

    testSingleCase(chrono, "idag på eftermiddagen", new Date(2012, 7, 10), (result) => {
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(10);
        expect(result.start.get("hour")).toBe(15);
    });

    testSingleCase(chrono, "idag på kvällen", new Date(2012, 7, 10), (result) => {
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(10);
        expect(result.start.get("hour")).toBe(20);
    });

    testSingleCase(chrono, "idag på natten", new Date(2012, 7, 10), (result) => {
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(10);
        expect(result.start.get("hour")).toBe(2);
    });

    testSingleCase(chrono, "idag vid midnatt", new Date(2012, 7, 10), (result) => {
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(10);
        expect(result.start.get("hour")).toBe(0);
    });

    testSingleCase(chrono, "imorgon kväll", new Date(2012, 7, 10), (result) => {
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(11);
        expect(result.start.get("hour")).toBe(20);
    });
});

test("Test - Time of day without the definite article", function () {
    testSingleCase(chrono, "imorgon morgon", new Date(2012, 7, 10), (result) => {
        expect(result.text).toBe("imorgon morgon");
        expect(result.start.get("day")).toBe(11);
        expect(result.start.get("hour")).toBe(6);
    });

    testSingleCase(chrono, "imorgon förmiddag", new Date(2012, 7, 10), (result) => {
        expect(result.text).toBe("imorgon förmiddag");
        expect(result.start.get("day")).toBe(11);
        expect(result.start.get("hour")).toBe(9);
    });

    testSingleCase(chrono, "idag middag", new Date(2012, 7, 10), (result) => {
        expect(result.text).toBe("idag middag");
        expect(result.start.get("day")).toBe(10);
        expect(result.start.get("hour")).toBe(12);
    });

    testSingleCase(chrono, "idag eftermiddag", new Date(2012, 7, 10), (result) => {
        expect(result.text).toBe("idag eftermiddag");
        expect(result.start.get("day")).toBe(10);
        expect(result.start.get("hour")).toBe(15);
    });

    testSingleCase(chrono, "idag kväll", new Date(2012, 7, 10), (result) => {
        expect(result.text).toBe("idag kväll");
        expect(result.start.get("day")).toBe(10);
        expect(result.start.get("hour")).toBe(20);
    });

    testSingleCase(chrono, "igår natt", new Date(2012, 7, 10), (result) => {
        expect(result.text).toBe("igår natt");
        expect(result.start.get("day")).toBe(9);
        expect(result.start.get("hour")).toBe(2);
    });

    testSingleCase(chrono, "övermorgon kväll", new Date(2012, 7, 10), (result) => {
        expect(result.text).toBe("övermorgon kväll");
        expect(result.start.get("day")).toBe(12);
        expect(result.start.get("hour")).toBe(20);
    });
});

test("Test - Time of day is not read from a longer word", function () {
    testSingleCase(chrono, "idag nattåg", new Date(2012, 7, 10, 14), (result) => {
        expect(result.text).toBe("idag");
        expect(result.start.get("hour")).toBe(14);
    });

    testSingleCase(chrono, "idag nattöppet", new Date(2012, 7, 10, 14), (result) => {
        expect(result.text).toBe("idag");
        expect(result.start.get("hour")).toBe(14);
    });

    testSingleCase(chrono, "idag kvällsmat", new Date(2012, 7, 10, 14), (result) => {
        expect(result.text).toBe("idag");
        expect(result.start.get("hour")).toBe(14);
    });

    testSingleCase(chrono, "idag middagsbord", new Date(2012, 7, 10, 14), (result) => {
        expect(result.text).toBe("idag");
        expect(result.start.get("hour")).toBe(14);
    });

    testUnexpectedResult(chrono, "god morgon");
});
