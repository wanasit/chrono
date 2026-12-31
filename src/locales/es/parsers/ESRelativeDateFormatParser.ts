import { ParsingContext } from "../../../chrono";
import { ParsingComponents } from "../../../results";
import { AbstractParserWithWordBoundaryChecking } from "../../../common/parsers/AbstractParserWithWordBoundary";
import { reverseDuration } from "../../../calculation/duration";
import { TIME_UNIT_DICTIONARY } from "../constants";

// "la próxima semana", "el pasado mes"
// "la semana que viene", "el mes pasado", "el año próximo"
const PATTERN = new RegExp(
    `(?:el|la)\\s*` +
        `(?:` +
        `(pr[óo]xim[oa]|pasad[oa])\\s*(semana|mes|año)|` +
        `(semana|mes|año)\\s*(pr[óo]xim[oa]|pasad[oa]|que\\s*viene)` +
        `)(?=\\W|$)`,
    "i"
);

export default class ESRelativeDateFormatParser extends AbstractParserWithWordBoundaryChecking {
    innerPattern(): RegExp {
        return PATTERN;
    }

    innerExtract(context: ParsingContext, match: RegExpMatchArray): ParsingComponents {
        const modifier = (match[1] || match[4]).toLowerCase();
        const unit = TIME_UNIT_DICTIONARY[(match[2] || match[3]).toLowerCase()];

        const duration = { [unit]: 1 };
        return ParsingComponents.createRelativeFromReference(
            context.reference,
            modifier.startsWith("pasad") ? reverseDuration(duration) : duration
        );
    }
}
