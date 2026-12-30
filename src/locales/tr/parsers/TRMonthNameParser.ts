import { ParsingContext } from "../../../chrono";
import { ParsingResult } from "../../../results";
import { findYearClosestToRef } from "../../../calculation/years";
import { matchAnyPattern } from "../../../utils/pattern";
import { lower, MONTH_DICTIONARY, RIGHT_BOUNDARY, turkishPattern } from "../constants";
import AbstractTRParser from "./AbstractTRParser";

// "Ocak 2027", "mart ayında". A month name alone is left out: "mart", "ocak" and "ekim" are also common words.
const PATTERN = turkishPattern(
    `(${matchAnyPattern(MONTH_DICTIONARY)})` +
        `(?:\\s*((?:19|20)\\d{2})|\\s*ay(?:ında|ı))(?:['’]?(?:da|de|ta|te))?${RIGHT_BOUNDARY}`
);

export default class TRMonthNameParser extends AbstractTRParser {
    innerPattern(): RegExp {
        return PATTERN;
    }

    innerExtract(context: ParsingContext, match: RegExpMatchArray): ParsingResult {
        const [text, monthText, yearText] = match;
        const month = MONTH_DICTIONARY[lower(monthText)];

        const result = context.createParsingResult(match.index, text);
        result.start.assign("month", month);
        result.start.imply("day", 1);
        if (yearText) {
            result.start.assign("year", parseInt(yearText));
        } else {
            result.start.imply("year", findYearClosestToRef(context.refDate, 1, month));
        }
        return result;
    }
}
