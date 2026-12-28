import AbstractMergeDateRangeRefiner from "../../../common/refiners/AbstractMergeDateRangeRefiner";
import { mergeDateTimeComponent } from "../../../calculation/mergingCalculation";
import { ParsingResult } from "../../../results";

/**
 * Merging date ranges: "11월 1일부터 11월 3일까지" (from Nov 1 to Nov 3), "월요일~금요일" (Monday–Friday).
 * 부터 = from, 까지 = until. 까지 comes after the second date and is not part of the text between.
 *
 * In "월요일~금요일 오전 9시~오후 6시" (Monday–Friday 9 AM–6 PM), the times are already merged with Friday. The range
 * then goes from Monday 9 AM to Friday 6 PM.
 */
export default class KOMergeDateRangeRefiner extends AbstractMergeDateRangeRefiner {
    patternBetween(): RegExp {
        return /^\s*(부터|~|～|-|–)\s*$/i;
    }

    shouldMergeResults(textBetween, currentResult, nextResult): boolean {
        if (nextResult.end && currentResult.start.isOnlyDate() && !nextResult.start.isOnlyTime()) {
            return !currentResult.end && textBetween.match(this.patternBetween()) != null;
        }
        return super.shouldMergeResults(textBetween, currentResult, nextResult);
    }

    mergeResults(textBetween, fromResult, toResult): ParsingResult {
        if (toResult.end) {
            fromResult.start = mergeDateTimeComponent(fromResult.start, toResult.start);
            toResult.start = toResult.end;
        }
        return super.mergeResults(textBetween, fromResult, toResult);
    }
}
