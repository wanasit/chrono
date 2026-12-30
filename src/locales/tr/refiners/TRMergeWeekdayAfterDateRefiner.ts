import { MergingRefiner } from "../../../common/abstractRefiners";
import { ParsingResult } from "../../../results";

// Turkish writes the weekday after the date: "5 Ocak Salı". The common refiner only handles the other order.
export default class TRMergeWeekdayAfterDateRefiner extends MergingRefiner {
    shouldMergeResults(textBetween: string, currentResult: ParsingResult, nextResult: ParsingResult): boolean {
        return (
            currentResult.start.isCertain("day") &&
            !currentResult.start.tags().has("result/relativeDate") &&
            nextResult.start.isOnlyWeekdayComponent() &&
            !nextResult.start.isCertain("hour") &&
            textBetween.match(/^,?\s*$/) != null
        );
    }

    mergeResults(textBetween: string, currentResult: ParsingResult, nextResult: ParsingResult): ParsingResult {
        const result = currentResult.clone();
        result.text = currentResult.text + textBetween + nextResult.text;
        result.start.assign("weekday", nextResult.start.get("weekday"));
        return result;
    }
}
