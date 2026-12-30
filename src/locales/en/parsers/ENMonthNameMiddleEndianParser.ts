import { ParsingContext } from "../../../chrono";
import { findYearClosestToRef } from "../../../calculation/years";
import { MONTH_DICTIONARY } from "../constants";
import { ORDINAL_NUMBER_PATTERN, parseOrdinalNumberPattern } from "../constants";
import { YEAR_PATTERN, parseYear } from "../constants";
import { matchAnyPattern } from "../../../utils/pattern";
import { AbstractParserWithWordBoundaryChecking } from "../../../common/parsers/AbstractParserWithWordBoundary";

// In the shared dictionary, "may." would also match the verb at the end of a sentence.
const MONTHS_BEFORE_DAY: typeof MONTH_DICTIONARY = { ...MONTH_DICTIONARY, "may.": MONTH_DICTIONARY.may };

// prettier-ignore
const PATTERN = new RegExp(
    `(${matchAnyPattern(MONTHS_BEFORE_DAY)})` +
        "(?:-|/|\\s*,?\\s*)" +
        `(${ORDINAL_NUMBER_PATTERN})(?!\\s*(?:am|pm))\\s*` +
        "(?:" +
            "(?:to|\\-)\\s*" +
            `(${ORDINAL_NUMBER_PATTERN})\\s*` +
        ")?" +
        "(?:" +
            `(?:-|/|\\s*,\\s*|\\s+)` +
            `(${YEAR_PATTERN})` +
        ")?" +
        "(?=\\W|$)(?!\\:\\d)",
    "i"
);

const MONTH_NAME_GROUP = 1;
const DATE_GROUP = 2;
const DATE_TO_GROUP = 3;
const YEAR_GROUP = 4;

/**
 * The parser for parsing US's date format that begin with month's name.
 *  - January 13
 *  - January 13, 2012
 *  - January 13 - 15, 2012
 * Note: Watch out for:
 *  - January 12:00
 *  - January 12.44
 *  - January 1222344
 *  - January 21 (when shouldSkipYearLikeDate=true)
 */
export default class ENMonthNameMiddleEndianParser extends AbstractParserWithWordBoundaryChecking {
    shouldSkipYearLikeDate: boolean;

    constructor(shouldSkipYearLikeDate: boolean) {
        super();
        this.shouldSkipYearLikeDate = shouldSkipYearLikeDate;
    }

    innerPattern(): RegExp {
        return PATTERN;
    }

    innerExtract(context: ParsingContext, match: RegExpMatchArray) {
        const month = MONTHS_BEFORE_DAY[match[MONTH_NAME_GROUP].toLowerCase()];
        const day = parseOrdinalNumberPattern(match[DATE_GROUP]);
        if (day > 31) {
            return null;
        }

        // Skip the case where the day looks like a year (ex: January 21)
        if (this.shouldSkipYearLikeDate) {
            if (!match[DATE_TO_GROUP] && !match[YEAR_GROUP] && match[DATE_GROUP].match(/^\d{2}$/)) {
                return null;
            }
        }
        const components = context
            .createParsingComponents({
                day: day,
                month: month,
            })
            .addTag("parser/ENMonthNameMiddleEndianParser");

        if (match[YEAR_GROUP]) {
            const year = parseYear(match[YEAR_GROUP]);
            components.assign("year", year);
        } else {
            const year = findYearClosestToRef(context.reference, day, month);
            components.imply("year", year);
        }
        if (!match[DATE_TO_GROUP]) {
            return components;
        }

        // Text can be 'range' value. Such as 'January 12 - 13, 2012'
        const endDate = parseOrdinalNumberPattern(match[DATE_TO_GROUP]);
        const result = context.createParsingResult(match.index, match[0]);
        result.start = components;
        result.end = components.clone();
        result.end.assign("day", endDate);

        return result;
    }
}
