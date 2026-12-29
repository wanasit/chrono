import * as chrono from "../../src/";
import { testSingleCase, testUnexpectedResult } from "../test_util";

test("Test - Single Expression", function () {
    testSingleCase(chrono.pt, "Ficaremos às 6.13 AM", new Date(2012, 7, 10), (result) => {
        expect(result.index).toBe(10);
        expect(result.text).toBe("às 6.13 AM");

        expect(result.start).not.toBeNull();
        expect(result.start.get("hour")).toBe(6);
        expect(result.start.get("minute")).toBe(13);

        expect(result.start).toBeDate(new Date(2012, 7, 10, 6, 13));
    });
});

test("Test - Range Expression", function () {
    testSingleCase(chrono.pt, "8:10 - 12.32", new Date(2012, 7, 10), (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("8:10 - 12.32");

        expect(result.start).not.toBeNull();
        expect(result.start.get("hour")).toBe(8);
        expect(result.start.get("minute")).toBe(10);

        expect(result.start.isCertain("day")).toBe(false);
        expect(result.start.isCertain("month")).toBe(false);
        expect(result.start.isCertain("year")).toBe(false);
        expect(result.start.isCertain("hour")).toBe(true);
        expect(result.start.isCertain("minute")).toBe(true);
        expect(result.start.isCertain("second")).toBe(false);
        expect(result.start.isCertain("millisecond")).toBe(false);

        expect(result.start).toBeDate(new Date(2012, 7, 10, 8, 10));

        expect(result.end).not.toBeNull();
        expect(result.end.get("hour")).toBe(12);
        expect(result.end.get("minute")).toBe(32);

        expect(result.end.isCertain("day")).toBe(false);
        expect(result.end.isCertain("month")).toBe(false);
        expect(result.end.isCertain("year")).toBe(false);
        expect(result.end.isCertain("hour")).toBe(true);
        expect(result.end.isCertain("minute")).toBe(true);
        expect(result.end.isCertain("second")).toBe(false);
        expect(result.end.isCertain("millisecond")).toBe(false);

        expect(result.end).toBeDate(new Date(2012, 7, 10, 12, 32));
    });

    testSingleCase(chrono.pt, " de 6:30pm a 11:00pm ", new Date(2012, 7, 10), (result) => {
        expect(result.index).toBe(1);
        expect(result.text).toBe("de 6:30pm a 11:00pm");

        expect(result.start).not.toBeNull();
        expect(result.start.get("hour")).toBe(18);
        expect(result.start.get("minute")).toBe(30);
        expect(result.start.get("meridiem")).toBe(1);

        expect(result.start).toBeDate(new Date(2012, 7, 10, 18, 30));

        expect(result.end).not.toBeNull();
        expect(result.end.get("hour")).toBe(23);
        expect(result.end.get("minute")).toBe(0);
        expect(result.end.get("meridiem")).toBe(1);

        expect(result.end).toBeDate(new Date(2012, 7, 10, 23, 0));
    });
});

test("Test - Date + Time Expression", function () {
    testSingleCase(chrono.pt, "Algo passou em 10 de Agosto de 2012 10:12:59 pm", new Date(2012, 7, 10), (result) => {
        expect(result.index).toBe(15);
        expect(result.text).toBe("10 de Agosto de 2012 10:12:59 pm");

        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(10);
        expect(result.start.get("hour")).toBe(22);
        expect(result.start.get("minute")).toBe(12);
        expect(result.start.get("second")).toBe(59);
        expect(result.start.get("millisecond")).toBe(0);
        expect(result.start.isCertain("millisecond")).toBe(false);

        expect(result.start).toBeDate(new Date(2012, 8 - 1, 10, 22, 12, 59));
    });
});

test("Test - Time Expression's Meridiem imply", function () {
    testSingleCase(chrono.pt, "de 1pm a 3", new Date(2012, 7, 10), (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("de 1pm a 3");

        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(10);
        expect(result.start.get("hour")).toBe(13);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start.get("second")).toBe(0);
        expect(result.start.get("millisecond")).toBe(0);
        expect(result.start.get("meridiem")).toBe(1);
        expect(result.start.isCertain("meridiem")).toBe(true);

        expect(result.end.get("year")).toBe(2012);
        expect(result.end.get("month")).toBe(8);
        expect(result.end.get("day")).toBe(10);
        expect(result.end.get("hour")).toBe(15);
        expect(result.end.get("minute")).toBe(0);
        expect(result.end.get("second")).toBe(0);
        expect(result.end.get("millisecond")).toBe(0);
        expect(result.end.isCertain("meridiem")).toBe(true);
    });
});

test("Test - Random date + time expression", function () {
    testSingleCase(chrono.pt, "segunda 4/29/2013 630-930am", (result, text) => {
        expect(result.text).toBe(text);
    });

    testSingleCase(chrono.pt, "terça 5/1/2013 1115am", (result, text) => {
        expect(result.text).toBe(text);
    });

    testSingleCase(chrono.pt, "quarta 5/3/2013 1230pm", (result, text) => {
        expect(result.text).toBe(text);
    });

    testSingleCase(chrono.pt, "domingo 5/6/2013  750am-910am", (result, text) => {
        expect(result.text).toBe(text);
    });

    testSingleCase(chrono.pt, "segunda-feira 5/13/2013 630-930am", (result, text) => {
        expect(result.text).toBe(text);
    });

    testSingleCase(chrono.pt, "quarta-feira 5/15/2013 1030am", (result, text) => {
        expect(result.text).toBe(text);
    });

    testSingleCase(chrono.pt, "quinta 6/21/2013 2:30", (result, text) => {
        expect(result.text).toBe(text);
    });

    testSingleCase(chrono.pt, "terça-feira 7/2/2013 1-230 pm", (result, text) => {
        expect(result.text).toBe(text);
    });

    testSingleCase(chrono.pt, "Segunda-feira, 6/24/2013, 7:00pm - 8:30pm", (result, text) => {
        expect(result.text).toBe(text);
    });

    testSingleCase(chrono.pt, "Quarta, 3 Julho de 2013 às 2pm", (result, text) => {
        expect(result.text).toBe(text);
    });

    testSingleCase(chrono.pt, "6pm", (result, text) => {
        expect(result.text).toBe(text);
    });

    testSingleCase(chrono.pt, "6 pm", (result, text) => {
        expect(result.text).toBe(text);
    });

    testSingleCase(chrono.pt, "7-10pm", (result, text) => {
        expect(result.text).toBe(text);
    });

    testSingleCase(chrono.pt, "11.1pm", (result, text) => {
        expect(result.text).toBe(text);
    });

    testSingleCase(chrono.pt, "às 12", (result, text) => {
        expect(result.text).toBe(text);
    });
});

test('Test - Time with "h"', function () {
    testSingleCase(chrono.pt, "A reunião é às 15h na sala 2", new Date(2012, 7, 10, 12), (result) => {
        expect(result.index).toBe(12);
        expect(result.text).toBe("às 15h");
        expect(result.start.get("hour")).toBe(15);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start.isCertain("hour")).toBe(true);
        expect(result.start.isCertain("day")).toBe(false);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 15));
        expect(result.end).toBeNull();
    });

    testSingleCase(chrono.pt, "à 1h", new Date(2012, 7, 10, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 1));
        expect(result.end).toBeNull();
    });

    testSingleCase(chrono.pt, "às 15h30", new Date(2012, 7, 10, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 15, 30));
        expect(result.end).toBeNull();
    });

    testSingleCase(chrono.pt, "às 15h30min", new Date(2012, 7, 10, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 15, 30));
        expect(result.end).toBeNull();
    });

    testSingleCase(chrono.pt, "às 15:30h", new Date(2012, 7, 10, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 15, 30));
        expect(result.end).toBeNull();
    });

    testSingleCase(chrono.pt, "às 15hs", new Date(2012, 7, 10, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 15));
        expect(result.end).toBeNull();
    });

    testSingleCase(chrono.pt, "às 15 horas", new Date(2012, 7, 10, 12), (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("às 15");
        expect(result.start).toBeDate(new Date(2012, 7, 10, 15));
        expect(result.end).toBeNull();
    });
});

test('Test - Date + time with "h"', function () {
    testSingleCase(chrono.pt, "Te vejo amanhã às 15h", new Date(2012, 7, 10, 12), (result) => {
        expect(result.index).toBe(8);
        expect(result.text).toBe("amanhã às 15h");
        expect(result.start).toBeDate(new Date(2012, 7, 11, 15));
        expect(result.end).toBeNull();
    });

    testSingleCase(chrono.pt, "amanha as 15h", new Date(2012, 7, 10, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 7, 11, 15));
        expect(result.end).toBeNull();
    });

    testSingleCase(chrono.pt, "10 de Agosto de 2012 às 9h30", new Date(2012, 7, 10, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 9, 30));
        expect(result.end).toBeNull();
    });

    testSingleCase(chrono.pt, "esta noite às 8h", new Date(2012, 7, 10, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 20));
        expect(result.end).toBeNull();
    });
});

test('Test - Range with "h"', function () {
    testSingleCase(chrono.pt, "Aberto das 9h às 18h30", new Date(2012, 7, 10, 12), (result) => {
        expect(result.index).toBe(7);
        expect(result.text).toBe("das 9h às 18h30");
        expect(result.start).toBeDate(new Date(2012, 7, 10, 9));
        expect(result.end).toBeDate(new Date(2012, 7, 10, 18, 30));
    });

    testSingleCase(chrono.pt, "das 9 às 18h", new Date(2012, 7, 10, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 9));
        expect(result.end).toBeDate(new Date(2012, 7, 10, 18));
    });

    testSingleCase(chrono.pt, "das 8h-12h", new Date(2012, 7, 10, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 8));
        expect(result.end).toBeDate(new Date(2012, 7, 10, 12));
    });

    testSingleCase(chrono.pt, "das 18h às 24h", new Date(2012, 7, 10, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 18));
        expect(result.end).toBeDate(new Date(2012, 7, 11, 0));
    });

    testSingleCase(chrono.pt, "amanhã das 22h até as 2h", new Date(2012, 7, 10, 12), (result, text) => {
        expect(result.text).toBe(text);
        expect(result.start).toBeDate(new Date(2012, 7, 11, 22));
        expect(result.end).toBeDate(new Date(2012, 7, 12, 2));
    });
});

test('Test - Duration or invalid time with "h"', function () {
    testUnexpectedResult(chrono.pt, "Uma reunião de 2h");

    testUnexpectedResult(chrono.pt, "Volto daqui a 2h");

    testUnexpectedResult(chrono.pt, "O filme dura 1h30");

    testUnexpectedResult(chrono.pt, "A loja fica aberta 24h");

    testUnexpectedResult(chrono.pt, "Todas as 24h do dia");

    testUnexpectedResult(chrono.pt, "às 25h");

    testUnexpectedResult(chrono.pt, "às 15h75");
});
