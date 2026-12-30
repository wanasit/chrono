import { ParsingContext } from "../../../chrono";
import { AbstractParserWithWordBoundaryChecking } from "../../../common/parsers/AbstractParserWithWordBoundary";
import { Meridiem } from "../../../types";
import { matchAnyPattern } from "../../../utils/pattern";
import { INTEGER_WORD_DICTIONARY, parseNumberPattern } from "../constants";

const NAMED_NUMBER = matchAnyPattern(INTEGER_WORD_DICTIONARY);
const PATTERN = new RegExp(
    `(?:(?:a\\s+)?quarter\\s+to|((?:a\\s+)?quarter|half|[1-5]\\d|[1-9]|${NAMED_NUMBER})\\s+past)` +
        `\\s+(1[0-2]|[1-9]|${NAMED_NUMBER})(?:\\s*(am|pm|a\\.m\\.|p\\.m\\.))?(?=\\W|$)`,
    "i"
);

export default class ENRelativeTimeParser extends AbstractParserWithWordBoundaryChecking {
    innerPattern() {
        return PATTERN;
    }

    innerExtract(context: ParsingContext, match: RegExpMatchArray) {
        // Only "quarter to" counts backwards. "3 to 5" is a range.
        const past = match[1]?.toLowerCase();
        const meridiem = match[3]?.toLowerCase();
        let hour = parseNumberPattern(match[2]);
        if (meridiem) {
            hour = (hour % 12) + (meridiem.startsWith("p") ? 12 : 0);
        }

        let minute: number;
        if (!past) {
            hour = meridiem ? (hour + 23) % 24 : hour === 1 ? 12 : hour - 1;
            minute = 45;
        } else if (past.endsWith("quarter")) {
            minute = 15;
        } else if (past === "half") {
            minute = 30;
        } else {
            minute = parseNumberPattern(past);
        }

        const components = context.createParsingComponents({ hour, minute });
        const period = hour < 12 ? Meridiem.AM : Meridiem.PM;
        if (meridiem) {
            components.assign("meridiem", period);
        } else {
            components.imply("meridiem", period);
        }
        return components.addTag("parser/ENRelativeTimeParser");
    }
}
