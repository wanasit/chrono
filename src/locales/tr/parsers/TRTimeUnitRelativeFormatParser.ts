import { ParsingContext } from "../../../chrono";
import { ParsingComponents } from "../../../results";
import { reverseDuration } from "../../../calculation/duration";
import { lower, parseDuration, RIGHT_BOUNDARY, TIME_UNITS_PATTERN, turkishPattern } from "../constants";
import AbstractTRParser from "./AbstractTRParser";

// "3 gün sonra", "iki hafta önce", "yarım saat içinde"
const PATTERN = turkishPattern(
    `(${TIME_UNITS_PATTERN})\\s*(sonra(?:ya)?|içinde|içerisinde|önce|evvel)${RIGHT_BOUNDARY}`
);

export default class TRTimeUnitRelativeFormatParser extends AbstractTRParser {
    innerPattern(): RegExp {
        return PATTERN;
    }

    innerExtract(context: ParsingContext, match: RegExpMatchArray): ParsingComponents {
        const duration = parseDuration(match[1]);
        return ParsingComponents.createRelativeFromReference(
            context.reference,
            /^(önce|evvel)$/.test(lower(match[2])) ? reverseDuration(duration) : duration
        );
    }
}
