import * as chrono from "../../src/";
import { testSingleCase, testUnexpectedResult } from "../test_util";

// REF: 2012-08-09 Thu
const REF = new Date(2012, 7, 9);

test("Test - full weekday names", () => {
    testSingleCase(chrono.vi, "H\u1ecdn v\u00e0o th\u1ee9 hai", REF, (r) => {
        expect(r.index).toBe(8);
        expect(r.start.get("weekday")).toBe(1);
    });
    testSingleCase(chrono.vi, "th\u1ee9 ba", REF, (r) => {
        expect(r.start.get("weekday")).toBe(2);
    });
    testSingleCase(chrono.vi, "th\u1ee9 t\u01b0", REF, (r) => {
        expect(r.start.get("weekday")).toBe(3);
    });
    testSingleCase(chrono.vi, "th\u1ee9 n\u0103m", REF, (r) => {
        expect(r.start.get("weekday")).toBe(4);
    });
    testSingleCase(chrono.vi, "th\u1ee9 s\u00e1u", REF, (r) => {
        expect(r.start.get("weekday")).toBe(5);
    });
    testSingleCase(chrono.vi, "th\u1ee9 b\u1ea3y", REF, (r) => {
        expect(r.start.get("weekday")).toBe(6);
    });
    testSingleCase(chrono.vi, "ch\u1ee7 nh\u1eadt", REF, (r) => {
        expect(r.start.get("weekday")).toBe(0);
    });
});

test("Test - abbreviations t2-t7 / cn", () => {
    testSingleCase(chrono.vi, "H\u1ecdn t2", REF, (r) => {
        expect(r.index).toBe(4);
        expect(r.start.get("weekday")).toBe(1);
    });
    testSingleCase(chrono.vi, "t7", REF, (r) => {
        expect(r.start.get("weekday")).toBe(6);
    });
    testSingleCase(chrono.vi, "cn", REF, (r) => {
        expect(r.start.get("weekday")).toBe(0);
    });
});

test("Test - weekday implies a date", () => {
    testSingleCase(chrono.vi, "th\u1ee9 hai t\u1edbi", REF, (r) => {
        expect(r.start.get("weekday")).toBe(1);
        expect(r.start.isCertain("day")).toBe(false); // implied, not certain
    });
});

test("Test - next weekday modifiers (tới/sau)", () => {
    // REF is Thu 2012-08-09; next Monday = 2012-08-13
    testSingleCase(chrono.vi, "th\u1ee9 hai t\u1edbi", REF, (r) => {
        expect(r.start.get("weekday")).toBe(1);
        expect(r.start.get("day")).toBe(13);
    });
    testSingleCase(chrono.vi, "th\u1ee9 hai sau", REF, (r) => {
        expect(r.start.get("weekday")).toBe(1);
        expect(r.start.get("day")).toBe(13);
    });
});

test("Test - last weekday modifier (qua)", () => {
    // REF is Thu 2012-08-09; last Monday = 2012-08-06
    testSingleCase(chrono.vi, "th\u1ee9 hai qua", REF, (r) => {
        expect(r.start.get("weekday")).toBe(1);
        expect(r.start.get("day")).toBe(6);
    });
});

test("Test - 'sau khi' conjunction not parsed as weekday modifier", () => {
    const results = chrono.vi.parse("thứ hai sau khi chiến tranh kết thúc", new Date(2012, 7, 10, 12));
    // Should parse 'thứ hai' (Monday) without consuming 'sau' from 'sau khi'
    expect(results.length).toBe(1);
    expect(results[0].text).toBe("thứ hai"); // 'sau' not included
});

test("Test - weekday written with digit: thứ 2", () => {
    testSingleCase(chrono.vi, "thứ 2", REF, (r) => {
        expect(r.text).toBe("thứ 2");
        expect(r.start.get("weekday")).toBe(1);
    });
});

test("Test - weekday written with digit: thứ 3", () => {
    testSingleCase(chrono.vi, "thứ 3", REF, (r) => {
        expect(r.text).toBe("thứ 3");
        expect(r.start.get("weekday")).toBe(2);
    });
});

test("Test - weekday written with digit: thứ 4", () => {
    testSingleCase(chrono.vi, "thứ 4", REF, (r) => {
        expect(r.text).toBe("thứ 4");
        expect(r.start.get("weekday")).toBe(3);
    });
});

test("Test - weekday written with digit: thứ 5", () => {
    testSingleCase(chrono.vi, "thứ 5", REF, (r) => {
        expect(r.text).toBe("thứ 5");
        expect(r.start.get("weekday")).toBe(4);
    });
});

test("Test - weekday written with digit: thứ 6", () => {
    testSingleCase(chrono.vi, "thứ 6", REF, (r) => {
        expect(r.text).toBe("thứ 6");
        expect(r.start.get("weekday")).toBe(5);
    });
});

test("Test - weekday written with digit: thứ 7", () => {
    testSingleCase(chrono.vi, "thứ 7", REF, (r) => {
        expect(r.text).toBe("thứ 7");
        expect(r.start.get("weekday")).toBe(6);
    });
});

test("Test - ordinal lần is not a weekday", () => {
    testUnexpectedResult(chrono.vi, "đây là lần thứ 2", REF);
});

test("Test - ordinal hạng is not a weekday", () => {
    testUnexpectedResult(chrono.vi, "xếp hạng thứ 3", REF);
});

test("Test - ordinal with uppercase and multiple spaces is not a weekday", () => {
    testUnexpectedResult(chrono.vi, "LẦN   thứ 4", REF);
});

test("Test - ordinal with tab is not a weekday", () => {
    testUnexpectedResult(chrono.vi, "HẠNG\tthứ 5", REF);
});

test("Test - weekday after rejected ordinal uses absolute match index", () => {
    testSingleCase(chrono.vi, "lần thứ 2, hẹn thứ 6", REF, (r) => {
        expect(r.index).toBe(15);
        expect(r.text).toBe("thứ 6");
        expect(r.start.get("weekday")).toBe(5);
    });
});

test("Test - weekday of given week: thứ sáu tuần này", () => {
    testSingleCase(chrono.vi, "thứ sáu tuần này", REF, (r) => {
        expect(r.text).toBe("thứ sáu tuần này");
        expect(r.start.get("year")).toBe(2012);
        expect(r.start.get("month")).toBe(8);
        expect(r.start.get("day")).toBe(10);
    });
});

test("Test - weekday of given week: thứ hai tuần sau", () => {
    testSingleCase(chrono.vi, "thứ hai tuần sau", REF, (r) => {
        expect(r.text).toBe("thứ hai tuần sau");
        expect(r.start.get("year")).toBe(2012);
        expect(r.start.get("month")).toBe(8);
        expect(r.start.get("day")).toBe(13);
    });
});

test("Test - weekday of given week: thứ 6 tuần tới", () => {
    testSingleCase(chrono.vi, "thứ 6 tuần tới", REF, (r) => {
        expect(r.text).toBe("thứ 6 tuần tới");
        expect(r.start.get("year")).toBe(2012);
        expect(r.start.get("month")).toBe(8);
        expect(r.start.get("day")).toBe(17);
    });
});

test("Test - weekday of given week: chủ nhật tuần sau", () => {
    testSingleCase(chrono.vi, "chủ nhật tuần sau", REF, (r) => {
        expect(r.text).toBe("chủ nhật tuần sau");
        expect(r.start.get("year")).toBe(2012);
        expect(r.start.get("month")).toBe(8);
        expect(r.start.get("day")).toBe(19);
    });
});

test("Test - weekday of given week: thứ hai tuần trước", () => {
    testSingleCase(chrono.vi, "thứ hai tuần trước", REF, (r) => {
        expect(r.text).toBe("thứ hai tuần trước");
        expect(r.start.get("year")).toBe(2012);
        expect(r.start.get("month")).toBe(7);
        expect(r.start.get("day")).toBe(30);
    });
});

test("Test - weekday of given week: thứ sáu tuần trước", () => {
    testSingleCase(chrono.vi, "thứ sáu tuần trước", REF, (r) => {
        expect(r.text).toBe("thứ sáu tuần trước");
        expect(r.start.get("year")).toBe(2012);
        expect(r.start.get("month")).toBe(8);
        expect(r.start.get("day")).toBe(3);
    });
});

test("Test - forwardDate preserves thứ hai tuần trước", () => {
    testSingleCase(chrono.vi, "thứ hai tuần trước", REF, { forwardDate: true }, (r) => {
        expect(r.text).toBe("thứ hai tuần trước");
        expect(r.start.tags().has("result/lastWeekday")).toBe(true);
        expect(r.start.get("year")).toBe(2012);
        expect(r.start.get("month")).toBe(7);
        expect(r.start.get("day")).toBe(30);
    });
});

test("Test - forwardDate preserves thứ sáu tuần rồi", () => {
    testSingleCase(chrono.vi, "thứ sáu tuần rồi", REF, { forwardDate: true }, (r) => {
        expect(r.text).toBe("thứ sáu tuần rồi");
        expect(r.start.tags().has("result/lastWeekday")).toBe(true);
        expect(r.start.get("year")).toBe(2012);
        expect(r.start.get("month")).toBe(8);
        expect(r.start.get("day")).toBe(3);
    });
});

test("Test - forwardDate preserves chủ nhật tuần qua", () => {
    testSingleCase(chrono.vi, "chủ nhật tuần qua", REF, { forwardDate: true }, (r) => {
        expect(r.text).toBe("chủ nhật tuần qua");
        expect(r.start.tags().has("result/lastWeekday")).toBe(true);
        expect(r.start.get("year")).toBe(2012);
        expect(r.start.get("month")).toBe(8);
        expect(r.start.get("day")).toBe(5);
    });
});

test("Test - forwardDate preserves future week", () => {
    testSingleCase(chrono.vi, "thứ hai tuần sau", REF, { forwardDate: true }, (r) => {
        expect(r.text).toBe("thứ hai tuần sau");
        expect(r.start.tags().has("result/lastWeekday")).toBe(false);
        expect(r.start.get("year")).toBe(2012);
        expect(r.start.get("month")).toBe(8);
        expect(r.start.get("day")).toBe(13);
    });
});
