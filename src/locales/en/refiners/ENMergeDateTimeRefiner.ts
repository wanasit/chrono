import AbstractMergeDateTimeRefiner from "../../../common/refiners/AbstractMergeDateTimeRefiner";
import { ParsingResult } from "../../../results";
import { Meridiem } from "../../../types";

/**
 * Merging date-only result and time-only result (see. AbstractMergeDateTimeRefiner).
 * This implementation should provide English connecting phases
 * - 2020-02-13 [at] 6pm
 * - Tomorrow [after] 7am
 */
export default class ENMergeDateTimeRefiner extends AbstractMergeDateTimeRefiner {
    patternBetween(): RegExp {
        return new RegExp("^\\s*(T|at|after|before|on|of|,|-|\\.|∙|:)?\\s*$");
    }

    mergeResults(textBetween: string, currentResult: ParsingResult, nextResult: ParsingResult): ParsingResult {
        const result = super.mergeResults(textBetween, currentResult, nextResult);
        const { start } = result;
        const hour = start.get("hour");

        // As in "8 at night", infer PM for 6–11, but leave the early hours in the morning.
        if (
            !result.end &&
            start.isCertain("hour") &&
            !start.isCertain("meridiem") &&
            hour >= 6 &&
            hour < 12 &&
            start.tags().has("casualReference/lastNight")
        ) {
            start.assign("hour", hour + 12);
            start.imply("meridiem", Meridiem.PM);
        }
        return result;
    }
}
