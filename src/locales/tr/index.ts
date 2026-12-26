import { includeCommonConfiguration } from "../../configurations";
import { Chrono, Configuration, Parser, Refiner } from "../../chrono";
import { ParsingResult, ParsingComponents, ReferenceWithTimezone } from "../../results";
import { Component, ParsedResult, ParsingOption, ParsingReference, Meridiem, Weekday } from "../../types";
import SlashDateFormatParser from "../../common/parsers/SlashDateFormatParser";
import ISOFormatParser from "../../common/parsers/ISOFormatParser";
import TRTimeExpressionParser from "./parsers/TRTimeExpressionParser";
import TRMonthNameLittleEndianParser from "./parsers/TRMonthNameLittleEndianParser";
import TRWeekdayParser from "./parsers/TRWeekdayParser";
import TRTimeUnitRelativeFormatParser from "./parsers/TRTimeUnitRelativeFormatParser";
import TRRelativeUnitParser from "./parsers/TRRelativeUnitParser";
import TRDayOfMonthParser from "./parsers/TRDayOfMonthParser";
import TRMonthNameParser from "./parsers/TRMonthNameParser";
import TRMergeWeekdayAfterDateRefiner from "./refiners/TRMergeWeekdayAfterDateRefiner";
import TRCasualDateParser from "./parsers/TRCasualDateParser";
import TRMergeTimeRangeRefiner from "./refiners/TRMergeTimeRangeRefiner";
import TRMergeDateRangeRefiner from "./refiners/TRMergeDateRangeRefiner";
import TRMergeDateTimeRefiner from "./refiners/TRMergeDateTimeRefiner";

export { Chrono, Parser, Refiner, ParsingResult, ParsingComponents, ReferenceWithTimezone };
export { Component, ParsedResult, ParsingOption, ParsingReference, Meridiem, Weekday };

// Shortcuts
export const casual = new Chrono(createCasualConfiguration());
export const strict = new Chrono(createConfiguration(true));

export function parse(text: string, ref?: ParsingReference | Date, option?: ParsingOption): ParsedResult[] {
    return casual.parse(text, ref, option);
}

export function parseDate(text: string, ref?: ParsingReference | Date, option?: ParsingOption): Date {
    return casual.parseDate(text, ref, option);
}

export function createCasualConfiguration(littleEndian = true): Configuration {
    const option = createConfiguration(false, littleEndian);
    option.parsers.unshift(new TRCasualDateParser());
    option.parsers.unshift(new TRRelativeUnitParser());
    return option;
}

export function createConfiguration(strictMode = true, littleEndian = true): Configuration {
    return includeCommonConfiguration(
        {
            parsers: [
                new ISOFormatParser(),
                new SlashDateFormatParser(littleEndian),
                new TRTimeExpressionParser(strictMode),
                new TRMonthNameLittleEndianParser(),
                new TRWeekdayParser(),
                new TRDayOfMonthParser(),
                new TRMonthNameParser(),
                new TRTimeUnitRelativeFormatParser(),
            ],
            refiners: [
                new TRMergeWeekdayAfterDateRefiner(),
                new TRMergeTimeRangeRefiner(),
                new TRMergeDateTimeRefiner(),
                new TRMergeDateRangeRefiner(),
            ],
        },
        strictMode
    );
}
