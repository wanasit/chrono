import AbstractMergeDateRangeRefiner from "../../../common/refiners/AbstractMergeDateRangeRefiner";
import { ParsingResult } from "../../../results";

// Joins "14:00 - 15:00" before a date is attached, so "pazartesi 14:00 - 15:00" stays on Monday.
export default class TRMergeTimeRangeRefiner extends AbstractMergeDateRangeRefiner {
    patternBetween(): RegExp {
        return /^\s*(-|–|ile)\s*$/i;
    }

    shouldMergeResults(textBetween: string, currentResult: ParsingResult, nextResult: ParsingResult): boolean {
        return (
            currentResult.start.isOnlyTime() &&
            nextResult.start.isOnlyTime() &&
            super.shouldMergeResults(textBetween, currentResult, nextResult)
        );
    }
}
