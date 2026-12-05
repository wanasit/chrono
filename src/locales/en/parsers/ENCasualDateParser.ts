import { ParsingContext } from "../../../chrono";
import { ParsingComponents, ParsingResult } from "../../../results";
import { AbstractParserWithWordBoundaryChecking } from "../../../common/parsers/AbstractParserWithWordBoundary";
import { assignSimilarDate } from "../../../utils/dates";
import * as references from "../../../common/casualReferences";

const PATTERN =
    /(now|today|tonight|(?:(?:\d+|an?|the)\s*)?days?\s*after\s*tomorrow|tomorrow|overmorrow|tmr|tmrw|(?:(?:\d+|an?|the)\s*)?days?\s*before\s*yesterday|yesterday|last\s*night)(?=\W|$)/i;

const DAY_AFTER_TOMORROW_PATTERN = /(?:(\d+|an?|the)\s*)?days?\s*after\s*tomorrow/i;
const DAY_BEFORE_YESTERDAY_PATTERN = /(?:(\d+|an?|the)\s*)?days?\s*before\s*yesterday/i;

function relativeDayCount(countWord: string | undefined): number {
    return countWord && /^\d+$/.test(countWord) ? parseInt(countWord, 10) : 1;
}

export default class ENCasualDateParser extends AbstractParserWithWordBoundaryChecking {
    innerPattern(context: ParsingContext): RegExp {
        return PATTERN;
    }

    innerExtract(context: ParsingContext, match: RegExpMatchArray): ParsingComponents | ParsingResult {
        let targetDate = context.refDate;
        const lowerText = match[0].toLowerCase();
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
                const afterMatch = lowerText.match(DAY_AFTER_TOMORROW_PATTERN);
                const beforeMatch = lowerText.match(DAY_BEFORE_YESTERDAY_PATTERN);
                if (afterMatch) {
                    // "day after tomorrow" == 2 days ahead; "N day(s) after tomorrow" == N days after tomorrow.
                    component = references.theDayAfter(context.reference, relativeDayCount(afterMatch[1]) + 1);
                } else if (beforeMatch) {
                    // "day before yesterday" == 2 days back; "N day(s) before yesterday" == N days before yesterday.
                    component = references.theDayBefore(context.reference, relativeDayCount(beforeMatch[1]) + 1);
                } else if (lowerText.match(/last\s*night/)) {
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
        }
        component.addTag("parser/ENCasualDateParser");
        return component;
    }
}
