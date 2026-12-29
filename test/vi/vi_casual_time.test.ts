import * as chrono from "../../src/";
import { testSingleCase, testUnexpectedResult } from "../test_util";

const REF = new Date(2012, 7, 10, 12); // 2012-08-10 noon

test("Test - sáng (morning, AM)", () => {
    // "buổi sáng" is a time-of-day modifier; test it with an explicit time expression
    testSingleCase(chrono.vi, "7 giờ sáng", REF, (r) => {
        expect(r.start.get("hour")).toBe(7);
        expect(r.start.get("meridiem")).toBe(0); // AM
    });
    // standalone "sáng" sets implied hour=9, AM
    testSingleCase(chrono.vi, "hôm nay buổi sáng", new Date(2012, 7, 10, 6), (r) => {
        expect(r.start.get("hour")).toBe(9);
        expect(r.start.get("meridiem")).toBe(0); // AM
    });
});

test("Test - trưa (noon, PM)", () => {
    testSingleCase(chrono.vi, "buổi trưa", REF, (r) => {
        expect(r.start.get("hour")).toBe(12);
        expect(r.start.get("meridiem")).toBe(1); // PM — noon is 12:00 PM
    });
});

test("Test - chiều (afternoon, PM)", () => {
    testSingleCase(chrono.vi, "buổi chiều", REF, (r) => {
        expect(r.start.get("hour")).toBe(15);
        expect(r.start.get("meridiem")).toBe(1); // PM
    });
});

test("Test - tối (evening, PM)", () => {
    testSingleCase(chrono.vi, "buổi tối", REF, (r) => {
        expect(r.start.get("hour")).toBe(19);
        expect(r.start.get("meridiem")).toBe(1); // PM
    });
});

test("Test - đêm (late night, PM)", () => {
    testSingleCase(chrono.vi, "buổi đêm", REF, (r) => {
        expect(r.start.get("hour")).toBe(22);
        expect(r.start.get("meridiem")).toBe(1); // PM
    });

    // Standalone "đêm" without "buổi" prefix — works after removing \b from pattern
    testSingleCase(chrono.vi, "đêm", REF, (r) => {
        expect(r.start.get("hour")).toBe(22);
        expect(r.start.get("meridiem")).toBe(1); // PM
    });
});

test("Test - nửa đêm (midnight, AM)", () => {
    testSingleCase(chrono.vi, "nửa đêm", REF, (r) => {
        expect(r.start.get("hour")).toBe(0);
        expect(r.start.get("meridiem")).toBe(0); // AM
    });
});

test("Test - bình minh / sáng sớm (dawn)", () => {
    testSingleCase(chrono.vi, "bình minh", REF, (r) => {
        expect(r.start.get("hour")).toBe(6);
        expect(r.start.get("meridiem")).toBe(0); // AM
    });

    testSingleCase(chrono.vi, "sáng sớm", REF, (r) => {
        expect(r.start.get("hour")).toBe(6);
        expect(r.start.get("meridiem")).toBe(0); // AM
    });
});

test("Test - time keyword merges with date", () => {
    testSingleCase(chrono.vi, "hôm nay buổi chiều", REF, (r) => {
        expect(r.start.get("day")).toBe(10);
        expect(r.start.get("hour")).toBe(15);
    });
});

test("Test - daypart date: sáng nay", () => {
    testSingleCase(chrono.vi, "sáng nay", REF, (r) => {
        expect(r.text).toBe("sáng nay");
        expect(r.start.get("year")).toBe(2012);
        expect(r.start.get("month")).toBe(8);
        expect(r.start.get("day")).toBe(10);
        expect(r.start.get("hour")).toBe(9);
    });
});

test("Test - daypart date: tối nay", () => {
    testSingleCase(chrono.vi, "tối nay", REF, (r) => {
        expect(r.text).toBe("tối nay");
        expect(r.start.get("year")).toBe(2012);
        expect(r.start.get("month")).toBe(8);
        expect(r.start.get("day")).toBe(10);
        expect(r.start.get("hour")).toBe(19);
    });
});

test("Test - daypart date: sáng mai", () => {
    testSingleCase(chrono.vi, "sáng mai", REF, (r) => {
        expect(r.text).toBe("sáng mai");
        expect(r.start.get("year")).toBe(2012);
        expect(r.start.get("month")).toBe(8);
        expect(r.start.get("day")).toBe(11);
        expect(r.start.get("hour")).toBe(9);
    });
});

test("Test - daypart date: chiều mai", () => {
    testSingleCase(chrono.vi, "chiều mai", REF, (r) => {
        expect(r.text).toBe("chiều mai");
        expect(r.start.get("year")).toBe(2012);
        expect(r.start.get("month")).toBe(8);
        expect(r.start.get("day")).toBe(11);
        expect(r.start.get("hour")).toBe(15);
    });
});

test("Test - daypart date: tối qua", () => {
    testSingleCase(chrono.vi, "tối qua", REF, (r) => {
        expect(r.text).toBe("tối qua");
        expect(r.start.get("year")).toBe(2012);
        expect(r.start.get("month")).toBe(8);
        expect(r.start.get("day")).toBe(9);
        expect(r.start.get("hour")).toBe(19);
    });
});

test("Test - daypart date: đêm qua", () => {
    testSingleCase(chrono.vi, "đêm qua", REF, (r) => {
        expect(r.text).toBe("đêm qua");
        expect(r.start.get("year")).toBe(2012);
        expect(r.start.get("month")).toBe(8);
        expect(r.start.get("day")).toBe(9);
        expect(r.start.get("hour")).toBe(22);
    });
});

test("Test - daypart date: 3 giờ chiều mai", () => {
    testSingleCase(chrono.vi, "3 giờ chiều mai", REF, (r) => {
        expect(r.text).toBe("3 giờ chiều mai");
        expect(r.start.get("year")).toBe(2012);
        expect(r.start.get("month")).toBe(8);
        expect(r.start.get("day")).toBe(11);
        expect(r.start.get("hour")).toBe(15);
    });
});

test("Test - daypart date: chiều mai lúc 3 giờ", () => {
    testSingleCase(chrono.vi, "chiều mai lúc 3 giờ", REF, (r) => {
        expect(r.text).toBe("chiều mai lúc 3 giờ");
        expect(r.start.get("year")).toBe(2012);
        expect(r.start.get("month")).toBe(8);
        expect(r.start.get("day")).toBe(11);
        expect(r.start.get("hour")).toBe(15);
    });
});

test("Test - daypart date: sáng hôm nay", () => {
    testSingleCase(chrono.vi, "sáng hôm nay", REF, (r) => {
        expect(r.text).toBe("sáng hôm nay");
        expect(r.start.get("year")).toBe(2012);
        expect(r.start.get("month")).toBe(8);
        expect(r.start.get("day")).toBe(10);
        expect(r.start.get("hour")).toBe(9);
    });
});

test("Test - daypart date: tối hôm qua", () => {
    testSingleCase(chrono.vi, "tối hôm qua", REF, (r) => {
        expect(r.text).toBe("tối hôm qua");
        expect(r.start.get("year")).toBe(2012);
        expect(r.start.get("month")).toBe(8);
        expect(r.start.get("day")).toBe(9);
        expect(r.start.get("hour")).toBe(19);
    });
});

test("Test - daypart date: tối chủ nhật", () => {
    testSingleCase(chrono.vi, "tối chủ nhật", REF, (r) => {
        expect(r.text).toBe("tối chủ nhật");
        expect(r.start.get("year")).toBe(2012);
        expect(r.start.get("month")).toBe(8);
        expect(r.start.get("day")).toBe(12);
        expect(r.start.get("hour")).toBe(19);
    });
});

test("Test - daypart date: SÁNG   MAI", () => {
    testSingleCase(chrono.vi, "SÁNG   MAI", REF, (r) => {
        expect(r.text).toBe("SÁNG   MAI");
        expect(r.start.get("year")).toBe(2012);
        expect(r.start.get("month")).toBe(8);
        expect(r.start.get("day")).toBe(11);
        expect(r.start.get("hour")).toBe(9);
    });
});

test("Test - daypart date: trưa\tmai", () => {
    testSingleCase(chrono.vi, "trưa\tmai", REF, (r) => {
        expect(r.text).toBe("trưa\tmai");
        expect(r.start.get("year")).toBe(2012);
        expect(r.start.get("month")).toBe(8);
        expect(r.start.get("day")).toBe(11);
        expect(r.start.get("hour")).toBe(12);
    });
});

test("Test - daypart date: buổi chiều mai", () => {
    testSingleCase(chrono.vi, "buổi chiều mai", REF, (r) => {
        expect(r.text).toBe("buổi chiều mai");
        expect(r.start.get("year")).toBe(2012);
        expect(r.start.get("month")).toBe(8);
        expect(r.start.get("day")).toBe(11);
        expect(r.start.get("hour")).toBe(15);
    });
});

test("Test - daypart date: hôm qua buổi tối", () => {
    testSingleCase(chrono.vi, "hôm qua buổi tối", REF, (r) => {
        expect(r.text).toBe("hôm qua buổi tối");
        expect(r.start.get("year")).toBe(2012);
        expect(r.start.get("month")).toBe(8);
        expect(r.start.get("day")).toBe(9);
        expect(r.start.get("hour")).toBe(19);
    });
});

test("Test - daypart date: ngày mai buổi sáng", () => {
    testSingleCase(chrono.vi, "ngày mai buổi sáng", REF, (r) => {
        expect(r.text).toBe("ngày mai buổi sáng");
        expect(r.start.get("year")).toBe(2012);
        expect(r.start.get("month")).toBe(8);
        expect(r.start.get("day")).toBe(11);
        expect(r.start.get("hour")).toBe(9);
    });
});

test("Test - shorthand without preceding daypart: nay", () => {
    testUnexpectedResult(chrono.vi, "nay", REF);
});

test("Test - shorthand without preceding daypart: mai", () => {
    testUnexpectedResult(chrono.vi, "mai", REF);
});

test("Test - shorthand without preceding daypart: qua", () => {
    testUnexpectedResult(chrono.vi, "qua", REF);
});

test("Test - shorthand without preceding daypart: đi qua đường", () => {
    testUnexpectedResult(chrono.vi, "đi qua đường", REF);
});

test("Test - rejected shorthand does not hide a later daypart date", () => {
    testSingleCase(chrono.vi, "mai, hẹn sáng nay", REF, (r) => {
        expect(r.index).toBe(9);
        expect(r.text).toBe("sáng nay");
        expect(r.start.get("day")).toBe(10);
        expect(r.start.get("hour")).toBe(9);
    });
});
