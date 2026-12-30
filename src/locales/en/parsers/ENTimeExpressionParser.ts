import { ParsingContext } from "../../../chrono";
import { ParsingComponents, ParsingResult } from "../../../results";
import { Meridiem } from "../../../types";
import { AbstractTimeExpressionParser } from "../../../common/parsers/AbstractTimeExpressionParser";
import { WEEKDAY_DICTIONARY } from "../constants";
import { matchAnyPattern } from "../../../utils/pattern";

const SHORT_TIME_AND_DATE = new RegExp(
    "^\\s*[1-9]\\s+(?:today|tomorrow|yesterday|on\\s+" + matchAnyPattern(WEEKDAY_DICTIONARY) + ")[.!?]?\\s*$",
    "i"
);

export default class ENTimeExpressionParser extends AbstractTimeExpressionParser {
    constructor(strictMode) {
        super(strictMode);
    }

    extract(context: ParsingContext, match: RegExpMatchArray): ParsingResult | null {
        // Only accept a lone digit in a short request like "9 tomorrow". In longer
        // sentences ("ship 9 tomorrow") the digit may be a quantity instead.
        if (!this.strictMode && match[0].trim().length === 1 && SHORT_TIME_AND_DATE.test(context.text)) {
            const index = match.index + match[1].length;
            return context.createParsingResult(index, index + 1, this.extractPrimaryTimeComponents(context, match));
        }
        return super.extract(context, match);
    }

    followingPhase(): string {
        return "\\s*(?:\\-|\\–|\\~|\\〜|to|until|through|till|\\?)\\s*";
    }

    primaryPrefix(): string {
        return "(?:(?:at|from)\\s*)??";
    }

    primarySuffix(): string {
        return "(?:\\s*(?:o\\W*clock|at\\s*night|in\\s*the\\s*(?:morning|afternoon)))?(?!/)(?=\\W|$)";
    }

    extractPrimaryTimeComponents(context: ParsingContext, match: RegExpMatchArray): null | ParsingComponents {
        const components = super.extractPrimaryTimeComponents(context, match);
        if (!components) {
            return components;
        }

        const text = match[0].toLowerCase();
        if (text.endsWith("night")) {
            const hour = components.get("hour");
            if (hour >= 6 && hour < 12) {
                components.assign("hour", components.get("hour") + 12);
                components.assign("meridiem", Meridiem.PM);
            } else if (hour < 6) {
                components.assign("meridiem", Meridiem.AM);
            }
        }

        if (text.endsWith("afternoon")) {
            components.assign("meridiem", Meridiem.PM);
            const hour = components.get("hour");
            if (hour >= 0 && hour <= 6) {
                components.assign("hour", components.get("hour") + 12);
            }
        }

        if (text.endsWith("morning")) {
            components.assign("meridiem", Meridiem.AM);
            const hour = components.get("hour");
            if (hour < 12) {
                components.assign("hour", components.get("hour"));
            }
        }

        return components.addTag("parser/ENTimeExpressionParser");
    }

    extractFollowingTimeComponents(
        context: ParsingContext,
        match: RegExpMatchArray,
        result: ParsingResult
    ): ParsingComponents | null {
        const followingComponents = super.extractFollowingTimeComponents(context, match, result);
        if (followingComponents) {
            followingComponents.addTag("parser/ENTimeExpressionParser");
        }
        return followingComponents;
    }
}
