import { ParsingContext } from "../../chrono";
import { AbstractParserWithWordBoundaryChecking } from "./AbstractParserWithWordBoundary";

// ISO 8601
// http://www.w3.org/TR/NOTE-datetime
// - YYYY-MM-DD
// - YYYY-MM-DDThh:mmTZD
// - YYYY-MM-DDThh:mm:ssTZD
// - YYYY-MM-DDThh:mm:ss.sTZD
// - TZD = (Z or +hh:mm or -hh:mm)

// Require a time after YYYYMMDD to avoid reading arbitrary eight-digit numbers as dates.
// Keep the existing support for single-digit fields only in the separated forms.
// prettier-ignore
const PATTERN = new RegExp(
    "(\\d{4})(?:-(\\d{1,2})-(\\d{1,2})|(\\d{2})(\\d{2})(?=T))" +
    "(?:T" +
        "(?:" +
            "(\\d{1,2}):(\\d{1,2})(?::(\\d{1,2})(?:\\.(\\d+))?)?" + // hh:mm[:ss.s]
            "|" +
            "(\\d{2})(\\d{2})(?:(\\d{2})(?:\\.(\\d+))?)?" + // hhmm[ss.s]
        ")" +
        "(Z|([+-]\\d{2}):?(\\d{2})?)?" + // TZD (Z or ±hh:mm or ±hhmm or ±hh)
    ")?" +
    "(?=\\W|$)",
    "i"
);

const YEAR_NUMBER_GROUP = 1;
const MONTH_NUMBER_GROUP = 2;
const DATE_NUMBER_GROUP = 3;
const BASIC_MONTH_NUMBER_GROUP = 4;
const BASIC_DATE_NUMBER_GROUP = 5;
const HOUR_NUMBER_GROUP = 6;
const MINUTE_NUMBER_GROUP = 7;
const SECOND_NUMBER_GROUP = 8;
const MILLISECOND_NUMBER_GROUP = 9;
const BASIC_HOUR_NUMBER_GROUP = 10;
const BASIC_MINUTE_NUMBER_GROUP = 11;
const BASIC_SECOND_NUMBER_GROUP = 12;
const BASIC_MILLISECOND_NUMBER_GROUP = 13;
const TZD_GROUP = 14;
const TZD_HOUR_OFFSET_GROUP = 15;
const TZD_MINUTE_OFFSET_GROUP = 16;

export default class ISOFormatParser extends AbstractParserWithWordBoundaryChecking {
    innerPattern(): RegExp {
        return PATTERN;
    }

    innerExtract(context: ParsingContext, match: RegExpMatchArray) {
        const components = context.createParsingComponents({
            "year": parseInt(match[YEAR_NUMBER_GROUP]),
            "month": parseInt(match[MONTH_NUMBER_GROUP] ?? match[BASIC_MONTH_NUMBER_GROUP]),
            "day": parseInt(match[DATE_NUMBER_GROUP] ?? match[BASIC_DATE_NUMBER_GROUP]),
        });
        const hour = match[HOUR_NUMBER_GROUP] ?? match[BASIC_HOUR_NUMBER_GROUP];
        if (hour != null) {
            components.assign("hour", parseInt(hour));
            components.assign("minute", parseInt(match[MINUTE_NUMBER_GROUP] ?? match[BASIC_MINUTE_NUMBER_GROUP]));

            const second = match[SECOND_NUMBER_GROUP] ?? match[BASIC_SECOND_NUMBER_GROUP];
            if (second != null) {
                components.assign("second", parseInt(second));
            }

            const fraction = match[MILLISECOND_NUMBER_GROUP] ?? match[BASIC_MILLISECOND_NUMBER_GROUP];
            if (fraction != null) {
                components.assign("millisecond", parseInt(fraction.padEnd(3, "0").slice(0, 3)));
            }
            if (match[TZD_GROUP] != null) {
                // The Zulu time zone (Z) is equivalent to UTC
                let offset = 0;
                if (match[TZD_HOUR_OFFSET_GROUP]) {
                    const hourOffset = parseInt(match[TZD_HOUR_OFFSET_GROUP]);
                    let minuteOffset = 0;
                    if (match[TZD_MINUTE_OFFSET_GROUP] != null) {
                        minuteOffset = parseInt(match[TZD_MINUTE_OFFSET_GROUP]);
                    }
                    offset = Math.abs(hourOffset) * 60 + minuteOffset;
                    if (match[TZD_HOUR_OFFSET_GROUP][0] === "-" && offset !== 0) {
                        offset = -offset;
                    }
                }
                components.assign("timezoneOffset", offset);
            }
        }
        return components.addTag("parser/ISOFormatParser");
    }
}
