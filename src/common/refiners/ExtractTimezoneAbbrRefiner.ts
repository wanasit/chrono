// Map ABBR -> Offset in minute
import { ParsingContext, Refiner } from "../../chrono";
import { TimezoneAbbrMap } from "../../types";
import { ParsingResult } from "../../results";
import { toTimezoneOffset } from "../../timezone";

const TIMEZONE_NAME_PATTERN = new RegExp("^\\s*,?\\s*(?:\\(([A-Z]{2,4})\\)|([A-Z]{2,4}))(?=\\W|$)", "i");

export default class ExtractTimezoneAbbrRefiner implements Refiner {
    constructor(private readonly timezoneOverrides?: TimezoneAbbrMap) {}

    refine(context: ParsingContext, results: ParsingResult[]): ParsingResult[] {
        const timezoneOverrides = context.option.timezones ?? {};

        results.forEach((result) => {
            const suffix = context.text.substring(result.index + result.text.length);
            const match = TIMEZONE_NAME_PATTERN.exec(suffix);
            if (!match) {
                return;
            }

            const rawTimezoneAbbr = match[1] ?? match[2];
            const timezoneAbbr = rawTimezoneAbbr.toUpperCase();
            const refDate = result.start.date() ?? result.refDate ?? new Date();
            const tzOverrides = { ...this.timezoneOverrides, ...timezoneOverrides };
            const extractedTimezoneOffset = toTimezoneOffset(timezoneAbbr, refDate, tzOverrides);
            if (extractedTimezoneOffset == null) {
                return;
            }
            context.debug(() => {
                console.log(
                    `Extracting timezone: '${timezoneAbbr}' into: ${extractedTimezoneOffset} for: ${result.start}`
                );
            });

            // A relative date without a reference timezone has no offset of its own. Compare with the reference's offset,
            // so a lowercase word after it ("in 2 days at 5pm get eggs") is not taken as a timezone.
            const currentTimezoneOffset =
                result.start.get("timezoneOffset") ??
                (result.start.tags().has("result/relativeDate") ? result.reference.getTimezoneOffset() : null);
            if (currentTimezoneOffset !== null && extractedTimezoneOffset != currentTimezoneOffset) {
                // We may already have extracted the timezone offset e.g. "11 am GMT+0900 (JST)"
                // - if they are equal, we also want to take the abbreviation text into result
                // - if they are not equal, we trust the offset more
                if (result.start.isCertain("timezoneOffset")) {
                    return;
                }

                // This is often because it's relative time with inferred timezone (e.g. in 1 hour, tomorrow)
                // Then, we want to double-check the abbr case (e.g. "GET" not "get")
                if (timezoneAbbr != rawTimezoneAbbr) {
                    return;
                }
            }

            if (result.start.isOnlyDate()) {
                // If the time is not explicitly mentioned,
                // Then, we also want to double-check the abbr case (e.g. "GET" not "get")
                if (timezoneAbbr != rawTimezoneAbbr) {
                    return;
                }
            }

            result.text += match[0];

            if (!result.start.isCertain("timezoneOffset")) {
                result.start.assign("timezoneOffset", extractedTimezoneOffset);
            }

            if (result.end != null && !result.end.isCertain("timezoneOffset")) {
                result.end.assign("timezoneOffset", extractedTimezoneOffset);
            }
        });

        return results;
    }
}
