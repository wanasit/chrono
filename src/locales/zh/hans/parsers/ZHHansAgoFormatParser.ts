import { ParsingContext } from "../../../../chrono";
import { AbstractParserWithWordBoundaryChecking } from "../../../../common/parsers/AbstractParserWithWordBoundary";
import { addDuration, Duration, reverseDuration } from "../../../../calculation/duration";
import { NUMBER, zhStringToNumber } from "../constants";

const PATTERN = new RegExp(
    "(\\d+|[" +
        Object.keys(NUMBER).join("") +
        "]+|半|几)(?:\\s*)" +
        "(?:个)?" +
        "(秒(?:钟)?|分钟|小时|钟|日|天|星期|礼拜|周|月|年)" +
        "(?:之)?前",
    "i"
);

const NUMBER_GROUP = 1;
const UNIT_GROUP = 2;

export default class ZHHansAgoFormatParser extends AbstractParserWithWordBoundaryChecking {
    patternLeftBoundary(): string {
        // Return a capturing group to ensure that the match index is correct in the base class
        // while avoiding matching CJK characters as word boundaries.
        return "()";
    }

    innerPattern(): RegExp {
        return PATTERN;
    }

    innerExtract(context: ParsingContext, match: RegExpMatchArray) {
        const result = context.createParsingResult(match.index, match[0]);

        let number = parseInt(match[NUMBER_GROUP]);
        if (isNaN(number)) {
            number = zhStringToNumber(match[NUMBER_GROUP]);
        }

        if (isNaN(number)) {
            const string = match[NUMBER_GROUP];
            if (string === "几") {
                number = 3;
            } else if (string === "半") {
                number = 0.5;
            } else {
                //just in case
                return null;
            }
        }

        let duration: Duration = {};
        const unit = match[UNIT_GROUP];
        const unitAbbr = unit[0];

        if (number === 0.5 && (unitAbbr == "日" || unitAbbr == "天")) {
            duration.hour = 12;
        } else if (unitAbbr.match(/[日天星礼周月年]/)) {
            if (unitAbbr == "日" || unitAbbr == "天") {
                duration.day = number;
            } else if (unitAbbr == "星" || unitAbbr == "礼" || unitAbbr == "周") {
                duration.week = number;
            } else if (unitAbbr == "月") {
                duration.month = number;
            } else if (unitAbbr == "年") {
                duration.year = number;
            }

            duration = reverseDuration(duration);

            const date = addDuration(context.refDate, duration);
            result.start.assign("year", date.getFullYear());
            result.start.assign("month", date.getMonth() + 1);
            result.start.assign("day", date.getDate());
            return result;
        } else if (unitAbbr == "秒") {
            duration.second = number;
        } else if (unitAbbr == "分") {
            duration.minute = number;
        } else if (unitAbbr == "小" || unitAbbr == "钟") {
            duration.hour = number;
        }

        duration = reverseDuration(duration);

        const date = addDuration(context.refDate, duration);
        result.start.imply("year", date.getFullYear());
        result.start.imply("month", date.getMonth() + 1);
        result.start.imply("day", date.getDate());
        result.start.assign("hour", date.getHours());
        result.start.assign("minute", date.getMinutes());
        result.start.assign("second", date.getSeconds());
        return result;
    }
}
