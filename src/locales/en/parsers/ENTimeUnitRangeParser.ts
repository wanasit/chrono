import { ParsingContext } from "../../../chrono";
import { AbstractParserWithWordBoundaryChecking } from "../../../common/parsers/AbstractParserWithWordBoundary";
import { ParsingComponents } from "../../../results";
import { matchAnyPattern } from "../../../utils/pattern";
import {
    INTEGER_WORD_DICTIONARY,
    parseNumberPattern,
    TIME_UNIT_DICTIONARY,
    TIME_UNIT_DICTIONARY_NO_ABBR,
} from "../constants";

const AMOUNT = `(?:[0-9]+|${matchAnyPattern(INTEGER_WORD_DICTIONARY)})`;

export default class ENTimeUnitRangeParser extends AbstractParserWithWordBoundaryChecking {
    private readonly patternRegex: RegExp;

    constructor(strictMode: boolean) {
        super();
        const units = strictMode ? TIME_UNIT_DICTIONARY_NO_ABBR : TIME_UNIT_DICTIONARY;
        this.patternRegex = new RegExp(`in\\s+(${AMOUNT})\\s+to\\s+(${AMOUNT})\\s+(${matchAnyPattern(units)})\\b`, "i");
    }

    innerPattern(): RegExp {
        return this.patternRegex;
    }

    innerExtract(context: ParsingContext, match: RegExpMatchArray) {
        const unit = TIME_UNIT_DICTIONARY[match[3].toLowerCase()];
        const start = parseNumberPattern(match[1]);
        const end = parseNumberPattern(match[2]);
        if (end < start) {
            return null;
        }
        return context.createParsingResult(
            match.index,
            match[0],
            ParsingComponents.createRelativeFromReference(context.reference, { [unit]: start }),
            ParsingComponents.createRelativeFromReference(context.reference, { [unit]: end })
        );
    }
}
