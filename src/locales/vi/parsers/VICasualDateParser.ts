import { ParsingContext } from "../../../chrono";
import { ParsingComponents } from "../../../results";
import { AbstractParserWithWordBoundaryChecking } from "../../../common/parsers/AbstractParserWithWordBoundary";
import * as references from "../../../common/casualReferences";

// "nay", "mai" and "qua" name a day only after a time of day, as in "sáng mai" or "tối qua"
const PATTERN = /(hôm nay|hôm qua|hôm kia|ngày mai|ngày kia|bây giờ|lúc này|nay|mai|qua)(?=\W|$)/i;

export default class VICasualDateParser extends AbstractParserWithWordBoundaryChecking {
    innerPattern(): RegExp {
        return PATTERN;
    }

    innerExtract(context: ParsingContext, match: RegExpMatchArray): ParsingComponents {
        const keyword = match[1].toLowerCase();
        if (
            /^(?:nay|mai|qua)$/.test(keyword) &&
            !/(?:sáng|trưa|chiều|tối|đêm)\s+$/i.test(context.text.slice(0, match.index))
        ) {
            return null;
        }

        switch (keyword) {
            case "bây giờ":
            case "lúc này":
                return references.now(context.reference);
            case "nay":
            case "hôm nay":
                return references.today(context.reference);
            case "qua":
            case "hôm qua":
                return references.yesterday(context.reference);
            case "hôm kia":
                return references.theDayBefore(context.reference, 2);
            case "mai":
            case "ngày mai":
                return references.tomorrow(context.reference);
            case "ngày kia":
                return references.theDayAfter(context.reference, 2);
        }
        return context.createParsingComponents();
    }
}
