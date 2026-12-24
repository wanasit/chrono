import { mergeDateTimeResult } from "../../../calculation/mergingCalculation";
import { ParsingResult } from "../../../results";
import AbstractMergeDateTimeRefiner from "../../../common/refiners/AbstractMergeDateTimeRefiner";

// A time of day on its own ("sáng", "tối") has nothing certain, so it looks like a date and like a time
const isTimeOfDay = (result: ParsingResult) => result.start.isOnlyDate() && result.start.isOnlyTime();

export default class VIMergeDateTimeRefiner extends AbstractMergeDateTimeRefiner {
    patternBetween(): RegExp {
        return /^\s*(?:lúc|vào|,|T|-)?\s*$/;
    }

    mergeResults(textBetween: string, currentResult: ParsingResult, nextResult: ParsingResult): ParsingResult {
        // In "tối hôm qua" the time of day comes first, and the date has to be taken from what follows it
        if (isTimeOfDay(currentResult) && !isTimeOfDay(nextResult) && nextResult.start.isOnlyDate()) {
            const result = mergeDateTimeResult(nextResult, currentResult);
            result.index = currentResult.index;
            result.text = currentResult.text + textBetween + nextResult.text;
            return result;
        }
        return super.mergeResults(textBetween, currentResult, nextResult);
    }
}
