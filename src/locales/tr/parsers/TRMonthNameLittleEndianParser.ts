import { ParsingContext } from "../../../chrono";
import { ParsingResult } from "../../../results";
import { findYearClosestToRef } from "../../../calculation/years";
import { matchAnyPattern } from "../../../utils/pattern";
import { lower, MONTH_DICTIONARY, parseYear, RIGHT_BOUNDARY, turkishPattern } from "../constants";
import AbstractTRParser from "./AbstractTRParser";

// "5 Ocak", "5-7 Ocak 2027", "5 Ocak'ta"
const PATTERN = turkishPattern(
    `(\\d{1,2})(?:\\s*(?:-|–)\\s*(\\d{1,2}))?\\s*` +
        `(${matchAnyPattern(MONTH_DICTIONARY)})` +
        `(?:\\s*(\\d{4}))?` +
        `(?:['’]?(?:dan|den|tan|ten|da|de|ta|te|a|e|ya|ye))?${RIGHT_BOUNDARY}`
);

export default class TRMonthNameLittleEndianParser extends AbstractTRParser {
    innerPattern(): RegExp {
        return PATTERN;
    }

    innerExtract(context: ParsingContext, match: RegExpMatchArray): ParsingResult | null {
        const [text, dayText, endDayText, monthText, yearText] = match;
        const day = parseInt(dayText);
        const month = MONTH_DICTIONARY[lower(monthText)];
        if (day < 1 || day > 31 || (endDayText && parseInt(endDayText) > 31)) {
            // Skip the whole day number, otherwise "45 Ocak" is retried as "5 Ocak".
            match.index = match.index + dayText.length;
            return null;
        }

        const result = context.createParsingResult(match.index, text);
        result.start.assign("day", day);
        result.start.assign("month", month);
        if (yearText) {
            result.start.assign("year", parseYear(yearText));
        } else {
            result.start.imply("year", findYearClosestToRef(context.refDate, day, month));
        }
        if (endDayText) {
            result.end = result.start.clone();
            result.end.assign("day", parseInt(endDayText));
        }
        return result;
    }
}
