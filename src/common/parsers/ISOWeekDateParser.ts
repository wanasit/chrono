import { ParsingContext } from "../../chrono";
import { ParsingResult } from "../../results";
import { Weekday } from "../../types";
import { AbstractParserWithWordBoundaryChecking } from "./AbstractParserWithWordBoundary";
import { toParsingComponents } from "../../calculation/weekDates";

// ISO 8601 Week Date (extended format)
// - YYYY-Www   (e.g. 2026-W42)   -> Monday..Sunday range
// - YYYY-Www-D (e.g. 2026-W42-3) -> single date (1 = Monday .. 7 = Sunday)
const PATTERN = new RegExp("([0-9]{4})-W([0-9]{2})(?:-([0-9]))?(?=\\W|$)", "i");

const YEAR_GROUP = 1;
const WEEK_GROUP = 2;
const WEEKDAY_GROUP = 3;

export default class ISOWeekDateParser extends AbstractParserWithWordBoundaryChecking {
    innerPattern(): RegExp {
        return PATTERN;
    }

    innerExtract(context: ParsingContext, match: RegExpMatchArray): ParsingResult | null {
        const year = parseInt(match[YEAR_GROUP], 10);
        const week = parseInt(match[WEEK_GROUP], 10);
        const weekday = match[WEEKDAY_GROUP] ? parseInt(match[WEEKDAY_GROUP], 10) : null;

        if (week < 1 || week > 53) {
            return null;
        }

        if (weekday != null) {
            const start = toParsingComponents({ year, week, weekday }, context.reference);
            if (!start) {
                return null;
            }
            return context.createParsingResult(match.index, match[0], start).addTag("parser/ISOWeekDateParser");
        }

        const start = toParsingComponents({ year, week }, context.reference);
        const end = toParsingComponents({ year, week, weekday: 7 }, context.reference);
        if (!start || !end) {
            return null;
        }
        end.delete("weekday");
        end.imply("weekday", Weekday.SUNDAY);

        return context.createParsingResult(match.index, match[0], start, end).addTag("parser/ISOWeekDateParser");
    }
}
