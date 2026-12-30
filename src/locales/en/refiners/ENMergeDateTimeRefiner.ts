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
        const dateFirst = currentResult.start.isOnlyDate();
        const date = dateFirst ? currentResult.start : nextResult.start;
        const time = dateFirst ? nextResult.start : currentResult.start;
        if (time.isCertain("hour") && date.tags().has("casualReference/night")) {
            // Resolve both clocks before the common merger checks for a midnight crossing.
            currentResult = currentResult.clone();
            nextResult = nextResult.clone();
            if (dateFirst) {
                implyNightMeridiem(currentResult, nextResult);
            } else {
                implyNightMeridiem(nextResult, currentResult);
            }
        }
        return super.mergeResults(textBetween, currentResult, nextResult);
    }
}

function implyNightMeridiem(date: ParsingResult, { start, end }: ParsingResult) {
    if (end) {
        const minutes = (end.get("hour") - start.get("hour")) * 60 + end.get("minute") - start.get("minute");
        // Don't let "tonight" force PM on both clocks in "11 to 2" or override an explicit AM/PM.
        if (minutes < 0 || start.isCertain("meridiem") || end.isCertain("meridiem")) {
            date.start.delete("meridiem");
        }

        // Keep the clock parser's interpretation of "8 to 10 AM" and "9 to 5 PM".
        // For "11 to 2 AM" or "8 to 22:30", an evening start gives the shorter range.
        if (start.isCertain("meridiem") || (end.isCertain("meridiem") && minutes >= 0 && minutes < 12 * 60)) {
            return;
        }
    }

    for (const clock of [start, end]) {
        if (clock?.isCertain("hour") && clock.get("hour") >= 6 && clock.get("hour") < 12) {
            clock.imply("meridiem", Meridiem.PM);
        }
    }
}
