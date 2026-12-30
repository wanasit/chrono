import { ParsingContext } from "../../../chrono";
import { ParsingComponents, ParsingResult } from "../../../results";
import { AbstractParserWithWordBoundaryChecking } from "../../../common/parsers/AbstractParserWithWordBoundary";
import * as references from "../../../common/casualReferences";

export default class NLCasualDateParser extends AbstractParserWithWordBoundaryChecking {
    innerPattern(context: ParsingContext): RegExp {
        return /(nu|vandaag|overmorgen|morgen|morgend|eergisteren|gisteren|gister)(?=\W|$)/i;
    }

    innerExtract(context: ParsingContext, match: RegExpMatchArray): ParsingComponents | ParsingResult {
        const lowerText = match[0].toLowerCase();
        const component = context.createParsingComponents();

        switch (lowerText) {
            case "nu":
                return references.now(context.reference);

            case "vandaag":
                return references.today(context.reference);

            case "morgen":
            case "morgend":
                return references.tomorrow(context.reference);

            case "gisteren":
            case "gister":
                return references.yesterday(context.reference);

            case "overmorgen":
                return references.theDayAfter(context.reference, 2);

            case "eergisteren":
                return references.theDayBefore(context.reference, 2);
        }

        return component;
    }
}
