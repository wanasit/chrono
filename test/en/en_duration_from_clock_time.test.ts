import * as chrono from "../../src";
import { testSingleCase } from "../test_util";

const REF = new Date(2012, 7, 10, 10, 0);

test("Test - '2 hours from 5pm' is two hours after 5pm", () => {
    testSingleCase(chrono, "2 hours from 5pm", REF, (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("2 hours from 5pm");
        expect(result.start.get("year")).toBe(2012);
        expect(result.start.get("month")).toBe(8);
        expect(result.start.get("day")).toBe(10);
        expect(result.start.get("hour")).toBe(19);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 19, 0));
    });
});

test("Test - '2 hours from 5pm' is two hours after 5pm in strict mode", () => {
    testSingleCase(chrono.strict, "2 hours from 5pm", REF, (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("2 hours from 5pm");
        expect(result.start.get("hour")).toBe(19);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 19, 0));
    });
});

test("Test - '30 minutes from 5pm' is thirty minutes after 5pm", () => {
    testSingleCase(chrono, "30 minutes from 5pm", REF, (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("30 minutes from 5pm");
        expect(result.start.get("hour")).toBe(17);
        expect(result.start.get("minute")).toBe(30);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 17, 30));
    });
});

test("Test - '30 minutes from 5pm' is thirty minutes after 5pm in strict mode", () => {
    testSingleCase(chrono.strict, "30 minutes from 5pm", REF, (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("30 minutes from 5pm");
        expect(result.start.get("hour")).toBe(17);
        expect(result.start.get("minute")).toBe(30);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 17, 30));
    });
});

test("Test - '2 hours from 17:00' is two hours after 17:00", () => {
    testSingleCase(chrono, "2 hours from 17:00", REF, (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("2 hours from 17:00");
        expect(result.start.get("hour")).toBe(19);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 19, 0));
    });
});

test("Test - '2 hours from 17:00' is two hours after 17:00 in strict mode", () => {
    testSingleCase(chrono.strict, "2 hours from 17:00", REF, (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("2 hours from 17:00");
        expect(result.start.get("hour")).toBe(19);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 19, 0));
    });
});

test("Test - '2 hours from noon' is two hours after noon", () => {
    testSingleCase(chrono.casual, "2 hours from noon", REF, (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("2 hours from noon");
        expect(result.start.get("hour")).toBe(14);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 14, 0));
    });
});

test("Test - '2 hours after 5pm' is two hours after 5pm", () => {
    testSingleCase(chrono, "2 hours after 5pm", REF, (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("2 hours after 5pm");
        expect(result.start.get("hour")).toBe(19);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 19, 0));
    });
});

test("Test - '2 hours after 5pm' is two hours after 5pm in strict mode", () => {
    testSingleCase(chrono.strict, "2 hours after 5pm", REF, (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("2 hours after 5pm");
        expect(result.start.get("hour")).toBe(19);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 19, 0));
    });
});

test("Test - '2 hours before 5pm' is two hours before 5pm", () => {
    testSingleCase(chrono, "2 hours before 5pm", REF, (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("2 hours before 5pm");
        expect(result.start.get("hour")).toBe(15);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 15, 0));
    });
});

test("Test - '2 hours before 5pm' is two hours before 5pm in strict mode", () => {
    testSingleCase(chrono.strict, "2 hours before 5pm", REF, (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("2 hours before 5pm");
        expect(result.start.get("hour")).toBe(15);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 15, 0));
    });
});

test("Test - '2 hours from 5pm tomorrow' keeps the clock time in strict mode", () => {
    testSingleCase(chrono.strict, "2 hours from 5pm tomorrow", REF, (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("2 hours from 5pm");
        expect(result.start.get("hour")).toBe(19);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 19, 0));
    });
});

test("Test - 'from 5pm' still keeps the from prefix", () => {
    testSingleCase(chrono, "from 5pm", REF, (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("from 5pm");
        expect(result.start.get("hour")).toBe(17);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 17, 0));
    });
});

test("Test - 'from 5pm to 7pm' stays a time range", () => {
    testSingleCase(chrono, "from 5pm to 7pm", REF, (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("from 5pm to 7pm");
        expect(result.start.get("hour")).toBe(17);
        expect(result.end.get("hour")).toBe(19);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 17, 0));
        expect(result.end).toBeDate(new Date(2012, 7, 10, 19, 0));
    });
});

test("Test - '2 hours from now' stays relative to the reference time", () => {
    testSingleCase(chrono, "2 hours from now", REF, (result) => {
        expect(result.index).toBe(0);
        expect(result.text).toBe("2 hours from now");
        expect(result.start.get("hour")).toBe(12);
        expect(result.start.get("minute")).toBe(0);
        expect(result.start).toBeDate(new Date(2012, 7, 10, 12, 0));
    });
});

test("Test - duration from a clock time inside a sentence", () => {
    testSingleCase(chrono, "The meeting is 2 hours from 5pm.", REF, (result) => {
        expect(result.index).toBe(15);
        expect(result.text).toBe("2 hours from 5pm");
        expect(result.start).toBeDate(new Date(2012, 7, 10, 19, 0));
    });
});
