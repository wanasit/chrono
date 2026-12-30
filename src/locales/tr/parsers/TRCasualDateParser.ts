import { ParsingContext } from "../../../chrono";
import { ParsingComponents } from "../../../results";
import * as references from "../../../common/casualReferences";
import { lower, RIGHT_BOUNDARY, turkishPattern } from "../constants";
import AbstractTRParser from "./AbstractTRParser";

const PATTERN = turkishPattern(
    `(şimdi|bugün|yarından sonra|öbür gün|yarın|evvelsi gün|önceki gün|dün)` +
        `(?:['’]?(?:kü|ki|den|dan|ye|de|e|a))?${RIGHT_BOUNDARY}`
);

export default class TRCasualDateParser extends AbstractTRParser {
    innerPattern(): RegExp {
        return PATTERN;
    }

    innerExtract(context: ParsingContext, match: RegExpMatchArray): ParsingComponents {
        switch (lower(match[1])) {
            case "şimdi":
                return references.now(context.reference);
            case "bugün":
                return references.today(context.reference);
            case "yarın":
                return references.tomorrow(context.reference);
            case "yarından sonra":
            case "öbür gün":
                return references.theDayAfter(context.reference, 2);
            case "dün":
                return references.yesterday(context.reference);
            default:
                return references.theDayBefore(context.reference, 2);
        }
    }
}
