import { ParsingContext } from "../../../chrono";
import { ParsingComponents } from "../../../results";
import { lower, RIGHT_BOUNDARY, TIME_UNIT_DICTIONARY, turkishPattern } from "../constants";
import AbstractTRParser from "./AbstractTRParser";

// "gelecek hafta", "geçen ay", "haftaya", "seneye"
const PATTERN = turkishPattern(
    `(?:(bu|gelecek|önümüzdeki|geçen|geçtiğimiz)\\s*(hafta|ay|yıl|sene)|(haftaya|seneye))${RIGHT_BOUNDARY}`
);

export default class TRRelativeUnitParser extends AbstractTRParser {
    innerPattern(): RegExp {
        return PATTERN;
    }

    innerExtract(context: ParsingContext, match: RegExpMatchArray): ParsingComponents {
        const [, modifier, unitText, word] = match;
        if (word) {
            const unit = lower(word) === "haftaya" ? "week" : "year";
            return ParsingComponents.createRelativeFromReference(context.reference, { [unit]: 1 });
        }
        const step = lower(modifier) === "bu" ? 0 : lower(modifier).startsWith("geç") ? -1 : 1;
        return ParsingComponents.createRelativeFromReference(context.reference, {
            [TIME_UNIT_DICTIONARY[lower(unitText)]]: step,
        });
    }
}
