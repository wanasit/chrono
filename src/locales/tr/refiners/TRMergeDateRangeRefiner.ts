import AbstractMergeDateRangeRefiner from "../../../common/refiners/AbstractMergeDateRangeRefiner";
import { ParsingResult } from "../../../results";

export default class TRMergeDateRangeRefiner extends AbstractMergeDateRangeRefiner {
    patternBetween(): RegExp {
        return /^\s*(-|–|ile)\s*$/i;
    }

    shouldMergeResults(textBetween: string, currentResult: ParsingResult, nextResult: ParsingResult): boolean {
        // "pazartesiden cumaya": the ablative suffix is what connects the two.
        const fromSuffix = /(dan|den|tan|ten)$/i.test(currentResult.text) && textBetween.match(/^\s*$/) != null;
        const simple = !currentResult.end && !nextResult.end;
        return (simple && fromSuffix) || super.shouldMergeResults(textBetween, currentResult, nextResult);
    }
}
