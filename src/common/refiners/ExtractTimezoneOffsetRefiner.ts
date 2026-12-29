import { ParsingContext, Refiner } from "../../chrono";
import { ParsingResult } from "../../results";

const TIMEZONE_OFFSET_PATTERN = new RegExp("^\\s*(?:\\(?(?:GMT|UTC)\\s?)?([+-])(\\d{1,2})(?::?(\\d{2}))?\\)?", "i");
const TIMEZONE_OFFSET_SIGN_GROUP = 1;
const TIMEZONE_OFFSET_HOUR_OFFSET_GROUP = 2;
const TIMEZONE_OFFSET_MINUTE_OFFSET_GROUP = 3;

export default class ExtractTimezoneOffsetRefiner implements Refiner {
    refine(context: ParsingContext, results: ParsingResult[]): ParsingResult[] {
        results.forEach(function (result) {
            if (result.start.isCertain("timezoneOffset")) {
                return;
            }

            const suffix = context.text.substring(result.index + result.text.length);
            const match = TIMEZONE_OFFSET_PATTERN.exec(suffix);
            if (!match) {
                return;
            }

            // Directly after a date with no time, "-05:00" is the time itself, as in "06/16/2022-05:00 PM".
            // After an ISO date it stays an offset, as in the xs:date form "2002-09-24-06:00".
            if (
                !result.start.isCertain("hour") &&
                !/\d{4}-\d{1,2}-\d{1,2}$/.test(result.text) &&
                /^-\d{1,2}:\d{2}/.test(match[0])
            ) {
                return;
            }

            context.debug(() => {
                console.log(`Extracting timezone: '${match[0]}' into : ${result}`);
            });

            const hourOffset = parseInt(match[TIMEZONE_OFFSET_HOUR_OFFSET_GROUP]);
            const minuteOffset = parseInt(match[TIMEZONE_OFFSET_MINUTE_OFFSET_GROUP] || "0");
            let timezoneOffset = hourOffset * 60 + minuteOffset;
            // No timezones have offsets greater than 14 hours, and the minute
            // part must be a real minute, so disregard this match
            if (minuteOffset > 59 || timezoneOffset > 14 * 60) {
                return;
            }
            if (match[TIMEZONE_OFFSET_SIGN_GROUP] === "-") {
                timezoneOffset = -timezoneOffset;
            }

            if (result.end != null) {
                result.end.assign("timezoneOffset", timezoneOffset);
            }

            result.start.assign("timezoneOffset", timezoneOffset);
            result.text += match[0];
        });

        return results;
    }
}
