import * as chrono from "../../src/";
import { testSingleCase, testUnexpectedResult } from "../test_util";

// Reference: 2012-08-10 (Friday) 12:00. 시 = hour, 분 = minute, 반 = half past, 오전 = AM, 오후 = PM.

test("Test - Single Expression", function () {
    // 오후 3시 = 3 PM
    testSingleCase(chrono.ko, "오후 3시", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.text).toBe("오후 3시");
        expect(result.start.get("hour")).toBe(15);
        expect(result.start.get("meridiem")).toBe(chrono.Meridiem.PM);
        expect(result.start).toBeDate(new Date(2012, 8 - 1, 10, 15));
    });

    // 오전 10시 30분 = 10:30 AM
    testSingleCase(chrono.ko, "오전 10시 30분", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.start).toBeDate(new Date(2012, 8 - 1, 10, 10, 30));
    });

    // 3시 반 = half past 3 (no AM/PM given: kept as 3, meridiem implied rather than certain)
    testSingleCase(chrono.ko, "3시 반", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.text).toBe("3시 반");
        expect(result.start.get("hour")).toBe(3);
        expect(result.start.get("minute")).toBe(30);
        expect(result.start.get("meridiem")).toBe(chrono.Meridiem.AM);
        expect(result.start.isCertain("meridiem")).toBe(false);
    });

    // 12시 = 12 o'clock with no AM/PM: implied PM (noon), like other locales
    testSingleCase(chrono.ko, "12시", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.start.get("hour")).toBe(12);
        expect(result.start.get("meridiem")).toBe(chrono.Meridiem.PM);
        expect(result.start.isCertain("meridiem")).toBe(false);
    });

    // 15시 = 15:00 (24-hour): PM is certain
    testSingleCase(chrono.ko, "15시", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.start.get("hour")).toBe(15);
        expect(result.start.isCertain("meridiem")).toBe(true);
    });

    // 점심 12시 = 12 at lunchtime (noon), 점심 1시 = 1 PM
    testSingleCase(chrono.ko, "점심 12시", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.text).toBe("점심 12시");
        expect(result.start.get("hour")).toBe(12);
        expect(result.start.get("meridiem")).toBe(chrono.Meridiem.PM);
    });
    testSingleCase(chrono.ko, "점심 1시", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.start.get("hour")).toBe(13);
    });

    // 저녁 7시 = 7 in the evening
    testSingleCase(chrono.ko, "저녁 7시", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.start.get("hour")).toBe(19);
    });

    // 새벽 2시 = 2 in the early morning
    testSingleCase(chrono.ko, "새벽 2시", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.start.get("hour")).toBe(2);
        expect(result.start.get("meridiem")).toBe(chrono.Meridiem.AM);
    });

    // 밤 12시 = 12 at night (midnight)
    testSingleCase(chrono.ko, "밤 12시", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.start.get("hour")).toBe(0);
    });

    // 세 시 = 3 o'clock, written with a native Korean number
    testSingleCase(chrono.ko, "세 시", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.start.get("hour")).toBe(3);
    });

    // 열두시 반 = half past 12 (native number, no space)
    testSingleCase(chrono.ko, "열두시 반", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.start.get("hour")).toBe(12);
        expect(result.start.get("minute")).toBe(30);
    });
});

test("Test - Range Expression", function () {
    // 오후 2시부터 4시까지 = from 2 PM to 4: the end stays in the afternoon
    testSingleCase(chrono.ko, "오후 2시부터 4시까지", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.text).toBe("오후 2시부터 4시");
        expect(result.start).toBeDate(new Date(2012, 8 - 1, 10, 14));
        expect(result.end).toBeDate(new Date(2012, 8 - 1, 10, 16));
        expect(result.end.get("meridiem")).toBe(chrono.Meridiem.PM);
        expect(result.end.isCertain("meridiem")).toBe(false);
    });

    // 회의는 내일 오후 2시부터 4시 반까지입니다 = The meeting is tomorrow from 2 PM to half past 4
    testSingleCase(chrono.ko, "회의는 내일 오후 2시부터 4시 반까지입니다", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.index).toBe(4);
        expect(result.text).toBe("내일 오후 2시부터 4시 반");
        expect(result.start).toBeDate(new Date(2012, 8 - 1, 11, 14));
        expect(result.end).toBeDate(new Date(2012, 8 - 1, 11, 16, 30));
    });

    // 오후 2시-4시 = 2 PM - 4: "-4" is not a timezone offset
    testSingleCase(chrono.ko, "오후 2시-4시", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.text).toBe("오후 2시-4시");
        expect(result.start.get("timezoneOffset")).toBeNull();
        expect(result.start).toBeDate(new Date(2012, 8 - 1, 10, 14));
        expect(result.end).toBeDate(new Date(2012, 8 - 1, 10, 16));
    });

    // 오후 2시 30분–2시 50분 = 2:30 PM – 2:50
    testSingleCase(chrono.ko, "오후 2시 30분–2시 50분", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.start).toBeDate(new Date(2012, 8 - 1, 10, 14, 30));
        expect(result.end).toBeDate(new Date(2012, 8 - 1, 10, 14, 50));
    });

    // 토요일 오전 10시 ~ 2시 = Saturday 10 AM ~ 2 (PM)
    testSingleCase(chrono.ko, "토요일 오전 10시 ~ 2시", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.text).toBe("토요일 오전 10시 ~ 2시");
        expect(result.start).toBeDate(new Date(2012, 8 - 1, 11, 10));
        expect(result.end).toBeDate(new Date(2012, 8 - 1, 11, 14));
    });

    // 오전 9시부터 9시까지 = from 9 AM to 9 (PM)
    testSingleCase(chrono.ko, "오전 9시부터 9시까지", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.start).toBeDate(new Date(2012, 8 - 1, 10, 9));
        expect(result.end).toBeDate(new Date(2012, 8 - 1, 10, 21));
    });

    // 오전 9시부터 22시까지 = from 9 AM to 22:00: a 24-hour end is kept as written
    testSingleCase(chrono.ko, "오전 9시부터 22시까지", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.start).toBeDate(new Date(2012, 8 - 1, 10, 9));
        expect(result.end).toBeDate(new Date(2012, 8 - 1, 10, 22));
    });

    // 11월 1일~11월 3일 오전 10시~오후 6시 = Nov 1 ~ Nov 3, 10 AM ~ 6 PM: the times are for the whole range of days
    testSingleCase(chrono.ko, "11월 1일~11월 3일 오전 10시~오후 6시", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.text).toBe("11월 1일~11월 3일 오전 10시~오후 6시");
        expect(result.start).toBeDate(new Date(2012, 11 - 1, 1, 10));
        expect(result.end).toBeDate(new Date(2012, 11 - 1, 3, 18));
    });

    // 월요일부터 금요일 오전 9시~6시 = from Monday to Friday, 9 AM ~ 6 (PM)
    testSingleCase(chrono.ko, "월요일부터 금요일 오전 9시~6시", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.start).toBeDate(new Date(2012, 8 - 1, 13, 9));
        expect(result.end).toBeDate(new Date(2012, 8 - 1, 17, 18));
    });

    // 새벽 1시부터 3시까지 = from 1 to 3 in the early morning
    testSingleCase(chrono.ko, "새벽 1시부터 3시까지", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.start).toBeDate(new Date(2012, 8 - 1, 10, 1));
        expect(result.end).toBeDate(new Date(2012, 8 - 1, 10, 3));
        expect(result.end.get("meridiem")).toBe(chrono.Meridiem.AM);
    });
});

test("Test - Range Expression that ends on the next day", function () {
    // 8월 15일 밤 11시부터 1시까지 = August 15 from 11 PM to 1 (AM)
    testSingleCase(chrono.ko, "8월 15일 밤 11시부터 1시까지", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.text).toBe("8월 15일 밤 11시부터 1시");
        expect(result.start).toBeDate(new Date(2012, 8 - 1, 15, 23));
        expect(result.end).toBeDate(new Date(2012, 8 - 1, 16, 1));
    });

    // 저녁 6시부터 6시까지 = from 6 PM to 6 (AM)
    testSingleCase(chrono.ko, "저녁 6시부터 6시까지", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.start).toBeDate(new Date(2012, 8 - 1, 10, 18));
        expect(result.end).toBeDate(new Date(2012, 8 - 1, 11, 6));
    });

    // 저녁 7시～12시 = 7 PM ~ 12 (midnight, not noon)
    testSingleCase(chrono.ko, "저녁 7시～12시", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.start).toBeDate(new Date(2012, 8 - 1, 10, 19));
        expect(result.end).toBeDate(new Date(2012, 8 - 1, 11, 0));
    });

    // 오전 11시부터 24시까지 = from 11 AM to 24:00 (midnight)
    testSingleCase(chrono.ko, "오전 11시부터 24시까지", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.start).toBeDate(new Date(2012, 8 - 1, 10, 11));
        expect(result.end).toBeDate(new Date(2012, 8 - 1, 11, 0));
    });

    // 오늘 18시부터 24시까지 = today from 18:00 to 24:00
    testSingleCase(chrono.ko, "오늘 18시부터 24시까지", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.start).toBeDate(new Date(2012, 8 - 1, 10, 18));
        expect(result.end).toBeDate(new Date(2012, 8 - 1, 11, 0));
    });

    // 내일 오후 3시부터 오전 11시까지 = tomorrow from 3 PM to 11 AM
    testSingleCase(chrono.ko, "내일 오후 3시부터 오전 11시까지", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.start).toBeDate(new Date(2012, 8 - 1, 11, 15));
        expect(result.end).toBeDate(new Date(2012, 8 - 1, 12, 11));
    });

    // 20시부터 9시까지 = 20:00 to 9:00 in 24-hour notation: the end is not 21:00
    testSingleCase(chrono.ko, "20시부터 9시까지", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.start).toBeDate(new Date(2012, 8 - 1, 10, 20));
        expect(result.end).toBeDate(new Date(2012, 8 - 1, 11, 9));
    });
});

test("Test - Negative cases", function () {
    // "2시간" = "2 hours" (a duration, not 2 o'clock)
    testUnexpectedResult(chrono.ko, "2시간 걸려요");

    // "오후 3시 - 4시간 소요" = "3 PM - takes 4 hours": the duration does not end the range
    testSingleCase(chrono.ko, "오후 3시 - 4시간 소요", new Date(2012, 8 - 1, 10, 12), (result) => {
        expect(result.text).toBe("오후 3시");
        expect(result.end).toBeNull();
    });

    // "오후 3시, 5시부터 6시까지" = "at 3 PM, from 5 to 6": only the second one is a range
    const results = chrono.ko.parse("오후 3시, 5시부터 6시까지", new Date(2012, 8 - 1, 10, 12));
    expect(results.length).toBe(2);
    expect(results[0].text).toBe("오후 3시");
    expect(results[0].end).toBeNull();
    expect(results[1].text).toBe("5시부터 6시");
});
