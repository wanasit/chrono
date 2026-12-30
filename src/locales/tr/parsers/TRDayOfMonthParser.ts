import { ParsingContext } from "../../../chrono";
import { ParsingResult } from "../../../results";
import { findYearClosestToRef } from "../../../calculation/years";
import { addDuration } from "../../../calculation/duration";
import { matchAnyPattern } from "../../../utils/pattern";
import { lower, MONTH_DICTIONARY, RIGHT_BOUNDARY, turkishPattern } from "../constants";
import AbstractTRParser from "./AbstractTRParser";

// "ayın 15'inde", "gelecek ayın 3'ü", "Ocak ayının 5'inde"
const PATTERN = turkishPattern(
    `(?:(${matchAnyPattern(MONTH_DICTIONARY)})\\s*ayının|(?:(bu|gelecek|önümüzdeki|geçen)\\s*)?ayın)` +
        `\\s*(\\d{1,2})(?:['’]?\\p{L}{1,4})?${RIGHT_BOUNDARY}`
);

export default class TRDayOfMonthParser extends AbstractTRParser {
    innerPattern(): RegExp {
        return PATTERN;
    }

    innerExtract(context: ParsingContext, match: RegExpMatchArray): ParsingResult | null {
        const [text, monthText, modifierText, dayText] = match;
        const day = parseInt(dayText);
        if (day < 1 || day > 31) {
            return null;
        }

        const result = context.createParsingResult(match.index, text);
        result.start.assign("day", day);
        if (monthText) {
            const month = MONTH_DICTIONARY[lower(monthText)];
            result.start.assign("month", month);
            result.start.imply("year", findYearClosestToRef(context.refDate, day, month));
            return result;
        }

        const modifier = modifierText ? lower(modifierText) : null;
        const today = context.reference.getDateWithAdjustedTimezone();
        let step = modifier === "geçen" ? -1 : modifier && modifier !== "bu" ? 1 : 0;
        // The common refiner can move a year or a weekday forward, but not an unstated month.
        if (!modifier && context.option.forwardDate && day < today.getDate()) {
            step = 1;
        }
        const first = new Date(today);
        first.setDate(1);
        const target = addDuration(first, { month: step });
        const set = modifier ? "assign" : "imply";
        result.start[set]("month", target.getMonth() + 1);
        result.start.imply("year", target.getFullYear());
        return result;
    }
}
