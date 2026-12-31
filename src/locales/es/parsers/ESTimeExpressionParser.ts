import { ParsingContext } from "../../../chrono";
import { ParsingComponents, ParsingResult } from "../../../results";
import { AbstractTimeExpressionParser } from "../../../common/parsers/AbstractTimeExpressionParser";

const PART_OF_DAY_SUFFIX = "(?:\\s*(?:de|por)\\s*la\\s*(?:mañana|manana|tarde|noche|madrugada))?(?!/)(?=\\W|$)";

const HOUR_GROUP = 2;
const AM_PM_HOUR_GROUP = 6;

export default class ESTimeExpressionParser extends AbstractTimeExpressionParser {
    primaryPrefix(): string {
        return "(?:(?:aslas|deslas|las?|al?|de|del)\\s*)?";
    }

    primarySuffix(): string {
        return PART_OF_DAY_SUFFIX;
    }

    followingPhase(): string {
        return "\\s*(?:\\-|\\–|\\~|\\〜|a(?:l)?|\\?)\\s*";
    }

    followingSuffix(): string {
        return PART_OF_DAY_SUFFIX;
    }

    extractPrimaryTimeComponents(context: ParsingContext, match: RegExpMatchArray): null | ParsingComponents {
        readPartOfDayAsMeridiem(match);
        const components = super.extractPrimaryTimeComponents(context, match);
        if (components && components.get("hour") == 0 && match[HOUR_GROUP] == "12" && match[0].match(/noche$/i)) {
            // "las 12 de la noche" is the midnight at the end of the day
            components.addDurationAsImplied({ day: 1 });
        }
        return components;
    }

    extractFollowingTimeComponents(
        context: ParsingContext,
        match: RegExpMatchArray,
        result: ParsingResult
    ): null | ParsingComponents {
        readPartOfDayAsMeridiem(match);
        return super.extractFollowingTimeComponents(context, match, result);
    }
}

function readPartOfDayAsMeridiem(match: RegExpMatchArray) {
    const partOfDay = match[0].match(/(mañana|manana|tarde|noche|madrugada)$/i);
    const hour = parseInt(match[HOUR_GROUP]);
    if (!partOfDay || match[AM_PM_HOUR_GROUP] || hour > 12) {
        return;
    }

    switch (partOfDay[1].toLowerCase()) {
        case "tarde":
            match[AM_PM_HOUR_GROUP] = "pm";
            break;

        case "noche":
            match[AM_PM_HOUR_GROUP] = hour >= 6 && hour < 12 ? "pm" : "am";
            break;

        case "madrugada":
            match[AM_PM_HOUR_GROUP] = "am";
            break;

        default:
            // "las 12 de la mañana" is noon
            match[AM_PM_HOUR_GROUP] = hour == 12 ? "pm" : "am";
    }
}
