import { ParsingContext, Refiner } from "../../../chrono";
import { ParsingResult } from "../../../results";

export const END_OF_PERIOD_TAG = "refiner/ENEndOfPeriodRefiner";

const PREFIX_PATTERN = /\b(?:last\s+day|end)\s+of\s+(?:the\s+)?$/i;
const RELATIVE_PERIOD_PATTERN = /^(this|last|past|next)\s*(week|month|year)$/i;
const RELATIVE_YEAR_SUFFIX_PATTERN = /^\s+(this|last|past|next)\s+year(?=\W|$)/i;

function modifierOffset(modifier: string): number {
    return modifier === "next" ? 1 : modifier === "last" || modifier === "past" ? -1 : 0;
}

/**
 * Moves a result preceded by "end of" or "last day of" to the last day of its period.
 * A relative period ("next week", "this year") comes from the relative parsers. Its end follows from the reference
 * date and the modifier alone, so it is computed from those rather than from the day the relative parser picked.
 * A named month ("July", "February 2024") has a certain month and no certain day, and keeps the year its parser chose.
 * Results carry END_OF_PERIOD_TAG, so a range ("from July to end of August") keeps the last day on its own side.
 */
export default class ENEndOfPeriodRefiner implements Refiner {
    refine(context: ParsingContext, results: ParsingResult[]): ParsingResult[] {
        results.forEach((result) => {
            // Bounded window (see ENCasualDateParser): scanning the whole
            // preceding text for every result is quadratic on long inputs.
            const windowStart = Math.max(0, result.index - 64);
            let prefix = context.text.substring(windowStart, result.index).match(PREFIX_PATTERN);
            if (prefix && windowStart > 0 && prefix.index === 0) {
                prefix = context.text.substring(0, result.index).match(PREFIX_PATTERN);
            }
            if (!prefix) {
                return;
            }

            const relativePeriod = result.text.match(RELATIVE_PERIOD_PATTERN);
            if (relativePeriod) {
                const modifier = relativePeriod[1].toLowerCase();
                this.moveToEndOfRelativePeriod(context, result, modifier, relativePeriod[2].toLowerCase());
            } else if (result.start.isCertain("month") && !result.start.isCertain("day")) {
                this.moveToEndOfMonth(context, result);
            } else {
                return;
            }

            // The relative parsers imply the reference time and UTC offset, but the end of a period is a whole day
            // like a named month, and the reference offset is wrong when a DST change lies in between
            result.start.imply("hour", 12);
            result.start.imply("minute", 0);
            result.start.imply("second", 0);
            result.start.imply("millisecond", 0);
            if (!result.start.isCertain("timezoneOffset")) {
                result.start.delete("timezoneOffset");
            }
            result.index -= prefix[0].length;
            result.text = prefix[0] + result.text;
            result.addTag(END_OF_PERIOD_TAG);
        });

        return results;
    }

    private moveToEndOfRelativePeriod(
        context: ParsingContext,
        result: ParsingResult,
        modifier: string,
        period: string
    ) {
        const offset = modifierOffset(modifier);
        const referenceDate = context.reference.getDateWithAdjustedTimezone();
        let lastDay: Date;

        if (period === "week") {
            lastDay = new Date(referenceDate.getTime());
            lastDay.setDate(referenceDate.getDate() + (6 - referenceDate.getDay()) + offset * 7);
        } else if (period === "month") {
            lastDay = new Date(referenceDate.getFullYear(), referenceDate.getMonth() + offset + 1, 0);
        } else {
            lastDay = new Date(referenceDate.getFullYear() + offset, 11, 31);
        }

        result.start.assign("day", lastDay.getDate());
        result.start.assign("month", lastDay.getMonth() + 1);
        result.start.assign("year", lastDay.getFullYear());
        result.start.delete("weekday");
        result.start.imply("weekday", lastDay.getDay());
    }

    private moveToEndOfMonth(context: ParsingContext, result: ParsingResult) {
        let year = result.start.get("year");
        const month = result.start.get("month");
        const suffix = context.text.substring(result.index + result.text.length).match(RELATIVE_YEAR_SUFFIX_PATTERN);

        if (suffix) {
            const modifier = suffix[1].toLowerCase();
            const referenceYear = context.reference.getDateWithAdjustedTimezone().getFullYear();
            year = referenceYear + modifierOffset(modifier);
            result.start.assign("year", year);
            result.text += suffix[0];
        }

        // ForwardDateRefiner moves a past year forward but keeps the day, so choose the year before the last day
        if (context.option.forwardDate && !result.start.isCertain("year")) {
            const referenceDate = context.reference.getDateWithAdjustedTimezone();
            while (new Date(year, month, 0, 12) < referenceDate) {
                year++;
            }
            result.start.imply("year", year);
        }

        result.start.assign("day", new Date(year, month, 0).getDate());
    }
}
