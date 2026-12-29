import { ParsingContext } from "../../../chrono";
import { ParsingComponents } from "../../../results";
import { WEEKDAY_DICTIONARY } from "../constants";
import { matchAnyPattern } from "../../../utils/pattern";
import { AbstractParserWithWordBoundaryChecking } from "../../../common/parsers/AbstractParserWithWordBoundary";
import { createParsingComponentsAtWeekday } from "../../../calculation/weekdays";
import { Weekday } from "../../../types";

const PATTERN = new RegExp(
    "(?:(?:\\,|\\(|\\（)\\s*)?" +
        "(?:on\\s*?)?" +
        "(?:(this|last|past|next)\\s*)?" +
        `(?:(${matchAnyPattern(WEEKDAY_DICTIONARY)})` +
        // Do not consume "after the next" in "Monday after the next meeting".
        "(?:\\s+(after\\s+(?:the\\s+)?next)(?=\\s*(?:$|[,.!?;:)]|at\\b|\\d)))?" +
        "|(weekend|weekday))" +
        "(?:\\s*(?:\\,|\\)|\\）))?" +
        "(?:\\s*(?:of\\s*)?(this|last|past|next)\\s*week)?" +
        "(?=\\W|$)",
    "i"
);

const PREFIX_GROUP = 1;
const WEEKDAY_GROUP = 2;
const AFTER_NEXT_GROUP = 3;
const WEEKEND_OR_WEEKDAY_GROUP = 4;
const POSTFIX_GROUP = 5;

export default class ENWeekdayParser extends AbstractParserWithWordBoundaryChecking {
    innerPattern(): RegExp {
        return PATTERN;
    }

    innerExtract(context: ParsingContext, match: RegExpMatchArray): ParsingComponents | null {
        const prefix = match[PREFIX_GROUP];
        const postfix = match[POSTFIX_GROUP];
        const afterNext = !!match[AFTER_NEXT_GROUP];
        let modifierWord = prefix || postfix;
        modifierWord = modifierWord || "";
        modifierWord = modifierWord.toLowerCase();

        let modifier = null;
        if (modifierWord == "last" || modifierWord == "past") {
            modifier = "last";
        } else if (modifierWord == "next" || afterNext) {
            modifier = "next";
        } else if (modifierWord == "this") {
            modifier = "this";
        }

        const weekday_word = (match[WEEKDAY_GROUP] || match[WEEKEND_OR_WEEKDAY_GROUP]).toLowerCase();
        let weekday;
        if (WEEKDAY_DICTIONARY[weekday_word] !== undefined) {
            weekday = WEEKDAY_DICTIONARY[weekday_word];
        } else if (weekday_word == "weekend") {
            // This depends on what days are weekend setting, but typically:
            // 'This/next weekend' means the coming Saturday, 'last weekend' means last Sunday.
            weekday = modifier == "last" ? Weekday.SUNDAY : Weekday.SATURDAY;
        } else if (weekday_word == "weekday") {
            // In English, the "weekday" means any day of the week except weekend.
            // This also depends on what days are weekend setting, but typically:
            // - On weekend ref, this means the coming Monday or last Friday.
            // - On weekday ref, this means the next/last working day.
            const refWeekday = context.reference.getDateWithAdjustedTimezone().getDay();
            if (refWeekday == Weekday.SUNDAY || refWeekday == Weekday.SATURDAY) {
                weekday = modifier == "last" ? Weekday.FRIDAY : Weekday.MONDAY;
            } else {
                weekday = refWeekday - 1;
                weekday = modifier == "last" ? weekday - 1 : weekday + 1;
                weekday = ((weekday + 5) % 5) + 1;
            }
            // The weekday above is already the adjacent working day. Use "this" to count forward to it,
            // because "next" would skip to the following week (e.g. "next Tuesday" on Monday).
            if (modifier == "next") {
                modifier = "this";
            }
        } else {
            return null;
        }

        const components = createParsingComponentsAtWeekday(context.reference, weekday, modifier);
        if (afterNext) {
            // Resolve "next Monday" as usual, then move one calendar week further.
            components.addDurationAsImplied({ week: 1 });
            components.assign("weekday", weekday);
        }
        return components;
    }
}
