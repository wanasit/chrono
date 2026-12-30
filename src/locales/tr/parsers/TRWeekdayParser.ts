import { ParsingContext } from "../../../chrono";
import { ParsingComponents } from "../../../results";
import { createParsingComponentsAtWeekday } from "../../../calculation/weekdays";
import { matchAnyPattern } from "../../../utils/pattern";
import { lower, RIGHT_BOUNDARY, turkishPattern, WEEKDAY_DICTIONARY } from "../constants";
import AbstractTRParser from "./AbstractTRParser";

const PATTERN = turkishPattern(
    `(?:((?:bu|gelecek|önümüzdeki|geçen|geçtiğimiz)(?:\\s*hafta)?|haftaya)\\s*)?` +
        `(${matchAnyPattern(WEEKDAY_DICTIONARY)})` +
        `(?:\\s*günü(?:ne|nden)?|['’]?(?:dan|den|ya|ye|da|de))?${RIGHT_BOUNDARY}`
);

export default class TRWeekdayParser extends AbstractTRParser {
    innerPattern(): RegExp {
        return PATTERN;
    }

    innerExtract(context: ParsingContext, match: RegExpMatchArray): ParsingComponents {
        const weekday = WEEKDAY_DICTIONARY[lower(match[2])];
        const prefix = match[1] ? lower(match[1]) : "";
        const past = prefix.startsWith("geç");

        if (prefix.endsWith("hafta") || prefix === "haftaya") {
            // A weekday of another calendar week; weeks start on Monday.
            const today = context.reference.getDateWithAdjustedTimezone().getDay();
            const weeks = prefix.startsWith("bu") ? 0 : past ? -1 : 1;
            const days = ((weekday + 6) % 7) - ((today + 6) % 7) + 7 * weeks;
            const component = context.createParsingComponents().addDurationAsImplied({ day: days });
            component.assign("weekday", weekday);
            return component;
        }

        let modifier: "this" | "next" | "last" | undefined;
        if (prefix === "bu") {
            modifier = "this";
        } else if (past) {
            modifier = "last";
        } else if (prefix) {
            modifier = "next";
        }
        return createParsingComponentsAtWeekday(context.reference, weekday, modifier);
    }
}
