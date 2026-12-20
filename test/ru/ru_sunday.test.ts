import * as chrono from "../../src";
import { testSingleCase, testUnexpectedResult } from "../test_util";

test("Test - Previous Sunday across New Year", () => {
    testSingleCase(chrono.ru.casual, "Встреча в прошлое воскресенье!", new Date(2027, 0, 3), (result) => {
        expect(result.start).toBeDate(new Date(2026, 11, 27, 12));
        expect(result.index).toBe(8);
        expect(result.text).toBe("в прошлое воскресенье");
    });
});

test("Test - Next Sunday with a time", () => {
    testSingleCase(chrono.ru.casual, "Звонок в следующее воскресенье в 13:45.", new Date(2027, 0, 3), (result) => {
        expect(result.start).toBeDate(new Date(2027, 0, 10, 13, 45));
        expect(result.index).toBe(7);
        expect(result.text).toBe("в следующее воскресенье в 13:45");
    });
});

test("Test - This Sunday after a Monday", () => {
    testSingleCase(chrono.ru.casual, "В ЭТО ВОСКРЕСЕНЬЕ", new Date(2026, 11, 28), (result) => {
        expect(result.start).toBeDate(new Date(2027, 0, 3, 12));
        expect(result.text).toBe("В ЭТО ВОСКРЕСЕНЬЕ");
    });
});

test("Test - Do not consume a pronoun before a different weekday", () => {
    testSingleCase(chrono.ru.casual, "Это понедельник.", new Date(2026, 0, 1), (result) => {
        expect(result.index).toBe(4);
        expect(result.text).toBe("понедельник");
        expect(result.start).toBeDate(new Date(2025, 11, 29, 12));
    });
});

test("Test - Do not join a neuter modifier to the weekday without a space", () => {
    testUnexpectedResult(chrono.ru.casual, "прошлоевоскресенье", new Date(2027, 0, 3));
});
