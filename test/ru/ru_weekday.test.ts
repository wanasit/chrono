import * as chrono from "../../src";
import { testSingleCase, testUnexpectedResult } from "../test_util";

test("Test - Single Expression", function () {
    testSingleCase(chrono.ru.casual, "понедельник", new Date(2012, 7, 9), (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("понедельник");
        expect(result.start).toBeDate(new Date(2012, 7, 6, 12));
    });

    testSingleCase(chrono.ru.casual, "Дедлайн в пятницу...", new Date(2012, 7, 9), (result) => {
        expect(result.index).toBe(8);
        expect(result.text).toBe("в пятницу");
        expect(result.start).toBeDate(new Date(2012, 7, 10, 12));
    });

    testSingleCase(chrono.ru.casual, "Дедлайн в прошлый четверг!", new Date(2012, 7, 9), (result) => {
        expect(result.index).toBe(8);
        expect(result.text).toBe("в прошлый четверг");
        expect(result.start).toBeDate(new Date(2012, 7, 2, 12));
    });

    testSingleCase(chrono.ru.casual, "Дедлайн в следующий вторник", new Date(2015, 3, 18), (result) => {
        expect(result.index).toBe(8);
        expect(result.text).toBe("в следующий вторник");
        expect(result.start).toBeDate(new Date(2015, 3, 21, 12));
    });
});

test("Test - Weekday With Casual Time", function () {
    testSingleCase(chrono.ru.casual, "Позвони в среду утром", new Date(2015, 3, 18), (result) => {
        expect(result.index).toBe(8);
        expect(result.text).toBe("в среду утром");
        expect(result.start).toBeDate(new Date(2015, 3, 15, 6));
    });
});

test("Test - Weekday Overlap", function () {
    testSingleCase(chrono.ru.casual, "воскресенье, 7 декабря 2014", new Date(2012, 7, 9), (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("воскресенье, 7 декабря 2014");
        expect(result.start).toBeDate(new Date(2014, 12 - 1, 7, 12));
    });
});

test("Test - forward dates only option", () => {
    testSingleCase(chrono.ru.casual, "В понедельник?", new Date(2012, 7, 9), { forwardDate: true }, (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("В понедельник");
        expect(result.start).toBeDate(new Date(2012, 7, 13, 12));
    });
});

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
