import { Parser, ParsingContext } from "../../../chrono";
import { Meridiem } from "../../../types";
import * as references from "../../../common/casualReferences";

const PATTERN =
    /一昨日|おととい|明後日|あさって|今日|きょう|本日|ほんじつ|昨日|きのう|明日|あした|今夜|こんや|今夕|こんゆう|今晩|こんばん|今朝|けさ/i;

// Three-day words that end in a shorter day word.
const SKIPPED_WORDS = /(?:先一昨日|さきおととい|明明後日|(?:し|やの)あさって)$/;

function normalizeTextToKanji(text: string) {
    switch (text) {
        case "きょう":
            return "今日";
        case "ほんじつ":
            return "本日";
        case "おととい":
            return "一昨日";
        case "きのう":
            return "昨日";
        case "あさって":
            return "明後日";
        case "あした":
            return "明日";
        case "こんや":
            return "今夜";
        case "こんゆう":
            return "今夕";
        case "こんばん":
            return "今晩";
        case "けさ":
            return "今朝";
        default:
            return text;
    }
}

export default class JPCasualDateParser implements Parser {
    pattern() {
        return PATTERN;
    }

    extract(context: ParsingContext, match: RegExpMatchArray) {
        if (SKIPPED_WORDS.test(context.text.substring(0, match.index + match[0].length))) {
            return null;
        }

        const text = normalizeTextToKanji(match[0]);

        const components = context.createParsingComponents();

        switch (text) {
            case "一昨日":
                return references.theDayBefore(context.reference, 2);

            case "昨日":
                return references.yesterday(context.reference);

            case "明後日":
                return references.theDayAfter(context.reference, 2);

            case "明日":
                return references.tomorrow(context.reference);

            case "本日":
            case "今日":
                return references.today(context.reference);
        }

        if (text == "今夜" || text == "今夕" || text == "今晩") {
            components.imply("hour", 22);
            components.assign("meridiem", Meridiem.PM);
        } else if (text.match("今朝")) {
            components.imply("hour", 6);
            components.assign("meridiem", Meridiem.AM);
        }

        const date = context.refDate;
        components.assign("day", date.getDate());
        components.assign("month", date.getMonth() + 1);
        components.assign("year", date.getFullYear());
        return components;
    }
}
