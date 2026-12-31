import { ParsingContext } from "../../../chrono";
import { ParsingComponents, ParsingResult, ReferenceWithTimezone } from "../../../results";
import { AbstractParserWithWordBoundaryChecking } from "../../../common/parsers/AbstractParserWithWordBoundary";
import { assignSimilarDate } from "../../../utils/dates";
import * as references from "../../../common/casualReferences";
import { NUMBER_PATTERN, parseNumberPattern } from "../constants";

const PATTERN =
    /(now|today|tonight|tomorrow|overmorrow|tmr|tmrw|yesterday|last\s*night|night\s+before\s+last)(?=\W|$)/i;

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

        default: {
            const isNightBeforeLast = /night\s+before\s+last/.test(lowerText);
            if (isNightBeforeLast || lowerText.match(/last\s*night/)) {
                // "last night" is the night that most recently began, so in
                // the early morning it is still the current calendar day.
                // "night before last" is the night before that one.
                const daysAgo = (targetDate.getHours() > 6 ? 1 : 0) + (isNightBeforeLast ? 1 : 0);
                if (daysAgo > 0) {
                    const previousDay = new Date(targetDate.getTime());
                    previousDay.setDate(previousDay.getDate() - daysAgo);
                    targetDate = previousDay;
                }

                assignSimilarDate(component, targetDate);
                component.imply("hour", 0);
            }
            break;
        }
    }

    component.addTag("parser/ENCasualDateParser");
    return component;
}

function tryMatchNDaysPrefix(context: ParsingContext, casual_date: ParsingResult): ParsingResult {
    const textBefore = context.text.substring(0, casual_date.index);
    const prefixMatch = N_DAYS_PREFIX_PATTERN.exec(textBefore);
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
