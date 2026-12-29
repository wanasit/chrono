import { ParsingContext, Parser } from "../../../chrono";
import { ParsingComponents } from "../../../results";
import { WEEKDAY_OFFSET } from "../constants";
import { createParsingComponentsAtWeekday } from "../../../calculation/weekdays";

const PATTERN = new RegExp("(前の|次の|今週)?(" + Object.keys(WEEKDAY_OFFSET).join("|") + ")(?:曜日|曜)", "i");

export default class JPWeekdayParser implements Parser {
    pattern(): RegExp {
        return PATTERN;
    }

    extract(context: ParsingContext, match: RegExpMatchArray): ParsingComponents {
        const dayOfWeek = match[2];
        const offset = WEEKDAY_OFFSET[dayOfWeek];
        if (offset === undefined) return null;

        const prefix = match[1] || "";

        let modifier = null;
        if (prefix.match(/前の/)) {
            modifier = "last";
        } else if (prefix.match(/次の/)) {
            modifier = "next";
        } else if (prefix.match(/今週/)) {
            modifier = "this";
        }
        // TODO: handle 先週, 来週. They are different from last and next.

        return createParsingComponentsAtWeekday(context.reference, offset, modifier);
    }
}
