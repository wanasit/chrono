import { ParsingContext } from "../../../chrono";
import { ParsingComponents, ParsingResult, ReferenceWithTimezone } from "../../../results";
import { AbstractParserWithWordBoundaryChecking } from "../../../common/parsers/AbstractParserWithWordBoundary";
import { assignSimilarDate } from "../../../utils/dates";
import * as references from "../../../common/casualReferences";
import { NUMBER_PATTERN, parseNumberPattern } from "../constants";

const PATTERN = /(now|today|tonight|tomorrow|overmorrow|tmr|tmrw|yesterday|last\s*night)(?=\W|$)/i;

const N_DAYS_PREFIX_PATTERN = new RegExp(`(?:^|\\W)((?:(${NUMBER_PATTERN})\\s+)?days?\\s+(before|after)\\s+)$`, "i");

export default class ENCasualDateParser extends AbstractParserWithWordBoundaryChecking {
    innerPattern(context: ParsingContext): RegExp {
        return PATTERN;
    }

    innerExtract(context: ParsingContext, match: RegExpMatchArray): ParsingComponents | ParsingResult {
        const component = extractCasualDateComponent(context, match[0].toLowerCase());
        const result = context.createParsingResult(match.index, match[0], component);
        return tryMatchNDaysPrefix(context, result);
    }
}

function extractCasualDateComponent(context: ParsingContext, lowerText: string): ParsingComponents {
    let targetDate = context.reference.getDateWithAdjustedTimezone();
    let component = context.createParsingComponents();

    switch (lowerText) {
        case "now":
            component = references.now(context.reference);
            break;

        case "today":
            component = references.today(context.reference);
            break;

        case "yesterday":
            component = references.yesterday(context.reference);
            break;

        case "tomorrow":
        case "tmr":
        case "tmrw":
            component = references.tomorrow(context.reference);
            break;

        case "tonight":
            component = references.tonight(context.reference);
            break;

        case "overmorrow":
            component = references.theDayAfter(context.reference, 2);
            break;

        default:
            if (lowerText.match(/last\s*night/)) {
                if (targetDate.getHours() > 6) {
                    const previousDay = new Date(targetDate.getTime());
                    previousDay.setDate(previousDay.getDate() - 1);
                    targetDate = previousDay;
                }

                assignSimilarDate(component, targetDate);
                component.imply("hour", 0);
            }
            break;
    }

    component.addTag("parser/ENCasualDateParser");
    return component;
}

function tryMatchNDaysPrefix(context: ParsingContext, casual_date: ParsingResult): ParsingResult {
    // Only a short suffix before the match can be an "N days before/after"
    // prefix. Scanning the whole preceding text for every match makes
    // parsing inputs with many matches quadratic, so check a bounded
    // window first and fall back to the full text only if a match touches
    // the window start (e.g. a very long digit sequence).
    const windowStart = Math.max(0, casual_date.index - 64);
    let prefixMatch = N_DAYS_PREFIX_PATTERN.exec(context.text.substring(windowStart, casual_date.index));
    if (prefixMatch && windowStart > 0 && prefixMatch.index === 0) {
        prefixMatch = N_DAYS_PREFIX_PATTERN.exec(context.text.substring(0, casual_date.index));
    }
    if (!prefixMatch) {
        return casual_date;
    }

    const prefix = prefixMatch[1];
    const numDays = prefixMatch[2] ? parseNumberPattern(prefixMatch[2]) : 1;
    const isBefore = prefixMatch[3].toLowerCase() === "before";
    const dayOffset = isBefore ? -numDays : numDays;

    const component = ParsingComponents.createRelativeFromReference(ReferenceWithTimezone.fromResult(casual_date), {
        day: dayOffset,
    });
    component.addTag("parser/ENCasualDateParser");

    return context.createParsingResult(casual_date.index - prefix.length, prefix + casual_date.text, component);
}
