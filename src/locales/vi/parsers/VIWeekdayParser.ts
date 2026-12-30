import { ParsingContext } from "../../../chrono";
import { ParsingComponents } from "../../../results";
import { WEEKDAY_DICTIONARY } from "../constants";
import { matchAnyPattern } from "../../../utils/pattern";
import { Weekday } from "../../../types";
import { AbstractParserWithWordBoundaryChecking } from "../../../common/parsers/AbstractParserWithWordBoundary";
import { createParsingComponentsAtWeekday } from "../../../calculation/weekdays";

const PATTERN = new RegExp(
    "(" +
        matchAnyPattern(WEEKDAY_DICTIONARY) +
        ")" +
        // 'sau khi' is a conjunction ("after when") — exclude via negative lookahead
        "(?:\\s*(tuần\\s*(?:này|tới|sau(?!\\s*khi)|trước(?!\\s*khi)|rồi|qua)|này|tới|sau(?!\\s*khi)|qua))?" +
        "(?=\\W|$)",
    "i"
);

const WEEKDAY_GROUP = 1;
const MODIFIER_GROUP = 2;

export default class VIWeekdayParser extends AbstractParserWithWordBoundaryChecking {
    innerPattern(): RegExp {
        return PATTERN;
    }

    innerExtract(context: ParsingContext, match: RegExpMatchArray): ParsingComponents {
        // "lần thứ 2" is "the second time", not a Monday.
        if (/(?:lần|hạng)\s+$/i.test(context.text.slice(0, match.index))) return null;

        const dowText = match[WEEKDAY_GROUP].toLowerCase();
        const dow = WEEKDAY_DICTIONARY[dowText];
        if (dow === undefined) return null;

        const modifier = match[MODIFIER_GROUP];
        if (modifier?.toLowerCase().startsWith("tuần")) {
            return createParsingComponentsInWeek(context, dow, modifier.toLowerCase());
        }

        let modifierType: "this" | "next" | "last" | null = null;
        if (modifier) {
            const m = modifier.toLowerCase();
            if (m.includes("tới") || m.includes("sau")) modifierType = "next";
            else if (m.includes("qua")) modifierType = "last";
        }

        return createParsingComponentsAtWeekday(context.reference, dow, modifierType);
    }
}

// "thứ sáu tuần sau" is the Friday of the next week, where weeks start on Monday
function createParsingComponentsInWeek(context: ParsingContext, dow: Weekday, week: string): ParsingComponents {
    const weekOffset = /tới|sau/.test(week) ? 1 : /trước|rồi|qua/.test(week) ? -1 : 0;
    const refDay = context.reference.getDateWithAdjustedTimezone().getDay();
    const day = ((dow + 6) % 7) - ((refDay + 6) % 7) + weekOffset * 7;

    const components = context.createParsingComponents().addDurationAsImplied({ day });
    components.assign("weekday", dow);
    if (weekOffset < 0) {
        components.addTag("result/lastWeekday");
    }
    return components;
}
