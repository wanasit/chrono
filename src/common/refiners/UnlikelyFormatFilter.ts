import { Filter } from "../abstractRefiners";
import { ParsingResult } from "../../results";

export default class UnlikelyFormatFilter extends Filter {
    constructor(private strictMode: boolean) {
        super();
    }

    isValid(context, result: ParsingResult): boolean {
        const text = result.text.replace(" ", "");
        // A bare number, or one that only got a numeric offset (e.g. "12+3", but not "12 UTC+3")
        if (
            text.match(/^\d*(\.\d*)?$/) ||
            (result.start.isCertain("timezoneOffset") && text.match(/^\d+[+-][\d:]+\)?$/))
        ) {
            context.debug(() => {
                console.log(`Removing unlikely result '${result.text}'`);
            });

            return false;
        }

        if (!result.start.isValidDate()) {
            context.debug(() => {
                console.log(`Removing invalid result: ${result} (${result.start})`);
            });

            return false;
        }

        if (result.end && !result.end.isValidDate()) {
            context.debug(() => {
                console.log(`Removing invalid result: ${result} (${result.end})`);
            });

            return false;
        }

        if (this.strictMode) {
            return this.isStrictModeValid(context, result);
        }

        return true;
    }

    private isStrictModeValid(context, result: ParsingResult) {
        if (result.start.isOnlyWeekdayComponent()) {
            context.debug(() => {
                console.log(`(Strict) Removing weekday only component: ${result} (${result.end})`);
            });

            return false;
        }

        return true;
    }
}
