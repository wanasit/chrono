import { ParsingContext } from "../../../chrono";
import { ParsingComponents, ParsingResult } from "../../../results";
import { Meridiem } from "../../../types";
import { AbstractParserWithWordBoundaryChecking } from "../../../common/parsers/AbstractParserWithWordBoundary";

// 15h, 15 h, 15hs, 15h30, 15h30min, 15:30h
const TIME_WITH_H_PATTERN = "\\d{1,2}(?:h\\d{2}(?:min)?|(?::\\d{2})?\\s*h(?:r?s)?)";

// The leading "às" or "das" is required: without it, "2h" is often a duration, e.g. "reunião de 2h".
const PATTERN = new RegExp(
    "(?:às|as|à|das)\\s*" +
        `(${TIME_WITH_H_PATTERN}|\\d{1,2}(?::\\d{2})?)` +
        `(?:\\s*(?:-|–|(?:até\\s*)?(?:às|as|à)|até|a)\\s*(${TIME_WITH_H_PATTERN}))?` +
        "(?=\\W|$)",
    "i"
);

const START_GROUP = 1;
const END_GROUP = 2;

/**
 * Times written with "h", which PTTimeExpressionParser does not read.
 * - às 15h
 * - às 15h30
 * - das 9h às 18h
 * - das 9 às 18h
 */
export default class PTSpecificTimeExpressionParser extends AbstractParserWithWordBoundaryChecking {
    innerPattern(): RegExp {
        return PATTERN;
    }

    innerExtract(context: ParsingContext, match: RegExpMatchArray): ParsingResult | null {
        // Without any "h" (e.g. "às 15:30"), leave it to PTTimeExpressionParser
        if (!match[END_GROUP] && !match[START_GROUP].match(/h/i)) {
            return null;
        }

        const start = PTSpecificTimeExpressionParser.extractTimeComponents(context, match[START_GROUP]);
        // "24h" is only clear as the end of a range
        if (!start || match[START_GROUP].startsWith("24")) {
            return null;
        }

        const result = context.createParsingResult(match.index, match[0], start);
        if (match[END_GROUP]) {
            result.end = PTSpecificTimeExpressionParser.extractTimeComponents(context, match[END_GROUP]);
            if (!result.end) {
                return null;
            }

            // e.g. "das 22h às 2h" or "das 18h às 24h"
            if (result.end.date().getTime() < result.start.date().getTime()) {
                result.end.addDurationAsImplied({ day: 1 });
            }
        }

        return result;
    }

    private static extractTimeComponents(context: ParsingContext, text: string): ParsingComponents | null {
        const [hourNumber, minute = 0] = text.match(/\d+/g).map(Number);
        const hour = hourNumber == 24 && minute == 0 ? 0 : hourNumber;
        if (hour >= 24 || minute >= 60) {
            return null;
        }

        const components = context.createParsingComponents();
        components.assign("hour", hour);
        components.assign("minute", minute);
        if (hour >= 12) {
            components.assign("meridiem", Meridiem.PM);
        } else {
            components.imply("meridiem", Meridiem.AM);
        }

        return components;
    }
}
