import { ParsingContext } from "../../../chrono";
import { ParsingComponents, ParsingResult } from "../../../results";
import { AbstractParserWithWordBoundaryChecking } from "../../../common/parsers/AbstractParserWithWordBoundary";
import * as references from "../../../common/casualReferences";

export default class PTCasualDateParser extends AbstractParserWithWordBoundaryChecking {
    innerPattern(context: ParsingContext): RegExp {
        return /(agora|hoje|depois\s+de\s+amanh[aã]|amanha|amanhã|antes\s+de\s+ontem|anteontem|ontem)(?=\W|$)/i;
    }

    innerExtract(context: ParsingContext, match: RegExpMatchArray): ParsingComponents | ParsingResult {
        const lowerText = match[0].toLowerCase().replace(/\s+/g, " ");
        const component = context.createParsingComponents();

        switch (lowerText) {
            case "agora":
                return references.now(context.reference);

            case "hoje":
                return references.today(context.reference);

            case "amanha":
            case "amanhã":
                return references.tomorrow(context.reference);

            case "ontem":
                return references.yesterday(context.reference);

            case "depois de amanha":
            case "depois de amanhã":
                return references.theDayAfter(context.reference, 2);

            case "antes de ontem":
            case "anteontem":
                return references.theDayBefore(context.reference, 2);
        }

        return component;
    }
}
