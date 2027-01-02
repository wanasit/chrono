import { ParsingContext } from "../../../chrono";
import { AbstractParserWithWordBoundaryChecking } from "../../../common/parsers/AbstractParserWithWordBoundary";
import { midnight } from "../../../common/casualReferences";
import { Meridiem } from "../../../types";
import { matchAnyPattern } from "../../../utils/pattern";
import { INTEGER_WORD_DICTIONARY, MONTH_DICTIONARY, parseNumberPattern } from "../constants";

const NAMED_HOUR = matchAnyPattern(INTEGER_WORD_DICTIONARY);
const MINUTES: Record<string, number> = {
    ...INTEGER_WORD_DICTIONARY,
    thirteen: 13,
    fourteen: 14,
    fifteen: 15,
    sixteen: 16,
    seventeen: 17,
    eighteen: 18,
    nineteen: 19,
};
const NAMED_MINUTE = matchAnyPattern(MINUTES);
// Match the whole number even when out of range: "sixty-five past six" is not "five past six".
const TENS: Record<string, number> = {
    twenty: 20,
    thirty: 30,
    forty: 40,
    fifty: 50,
    sixty: 60,
    seventy: 70,
    eighty: 80,
    ninety: 90,
};
const COMPOUND_MINUTES = `${matchAnyPattern(TENS)}(?:(?:-|\\s+)${NAMED_MINUTE})?`;
const PERIOD = /am|pm|a\.m\.|p\.m\.|in\s+the\s+(?:morning|afternoon|evening)|at\s+night/i;
// Leave numbers such as "5,000", "5%" and "7 March" to their own contexts.
const NUMERIC_HOUR = `(?:1[0-2]|[1-9])(?![,/]\\d|\\s*%|\\s+${matchAnyPattern(MONTH_DICTIONARY)}\\b)`;
const PATTERN = new RegExp(
    `(?:(?:a\\s+)?quarter\\s+to|((?:a\\s+)?quarter|half|[1-5]\\d|[1-9]|${NAMED_MINUTE}|${COMPOUND_MINUTES})\\s+past)` +
        `\\s+(?:(${NUMERIC_HOUR}|${NAMED_HOUR})(?![.:：]\\d)(?:\\s*(${PERIOD.source}))?|(noon|midday|midnight))(?=\\W|$)`,
    "i"
);

export default class ENRelativeTimeParser extends AbstractParserWithWordBoundaryChecking {
    innerPattern() {
        return PATTERN;
    }

    innerExtract(context: ParsingContext, match: RegExpMatchArray) {
        // Only "quarter to" counts backwards. "3 to 5" is a range.
        const past = match[1]?.toLowerCase();
        const anchor = match[4]?.toLowerCase();
        const meridiem = anchor ? (anchor === "midnight" ? "am" : "pm") : match[3]?.toLowerCase();
        let hour = anchor ? 12 : parseNumberPattern(match[2]);
        if (meridiem) {
            const pm =
                meridiem.startsWith("p") ||
                meridiem.endsWith("afternoon") ||
                meridiem.endsWith("evening") ||
                (meridiem.endsWith("night") && hour >= 6 && hour < 12);
            hour = (hour % 12) + (pm ? 12 : 0);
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
            const [base, units] = past.split(/-|\s+/);
            const ones = units ? MINUTES[units] : 0;
            minute = (TENS[base] ?? MINUTES[base] ?? parseInt(base, 10)) + ones;
            if (minute >= 60 || ones > 9) {
                match.index += past.length;
                return null;
            }
        }

        const components =
            anchor === "midnight" && past ? midnight(context.reference) : context.createParsingComponents();
        components.assign("hour", hour);
        components.assign("minute", minute);
        const period = hour < 12 ? Meridiem.AM : Meridiem.PM;
        if (meridiem) {
            components.assign("meridiem", period);
        } else {
            components.imply("meridiem", period);
        }
        return components.addTag("parser/ENRelativeTimeParser");
    }
}
