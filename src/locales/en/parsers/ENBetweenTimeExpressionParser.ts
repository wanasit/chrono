import { ParsingContext } from "../../../chrono";
import { ParsingResult } from "../../../results";
import ENTimeExpressionParser from "./ENTimeExpressionParser";

// Keep "and" local to "between" ranges so ordinary lists of times stay separate.
export default class ENBetweenTimeExpressionParser extends ENTimeExpressionParser {
    primaryPrefix(): string {
        return "\\bbetween\\s+";
    }

    followingPhase(): string {
        return "\\s+and\\s+";
    }

    extract(context: ParsingContext, match: RegExpMatchArray): ParsingResult | null {
        const result = super.extract(context, match);
        // Bare numbers can be quantities, e.g. "between 5 and 6 people".
        return result?.end && /[:：]|[ap]\.?m/i.test(result.text) ? result : null;
    }
}
