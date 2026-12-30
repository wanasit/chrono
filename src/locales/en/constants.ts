import { matchAnyPattern, repeatedTimeunitPattern } from "../../utils/pattern";
import { findMostLikelyADYear } from "../../calculation/years";
import { Duration } from "../../calculation/duration";
import { Timeunit, Weekday } from "../../types";

export const WEEKDAY_DICTIONARY: { [word: string]: Weekday } = {
    sunday: 0,
    sun: 0,
    "sun.": 0,
    monday: 1,
    mon: 1,
    "mon.": 1,
    tuesday: 2,
    tue: 2,
    "tue.": 2,
    tues: 2,
    "tues.": 2,
    wednesday: 3,
    wed: 3,
    "wed.": 3,
    thursday: 4,
    thurs: 4,
    "thurs.": 4,
    thur: 4,
    "thur.": 4,
    thu: 4,
    "thu.": 4,
    friday: 5,
    fri: 5,
    "fri.": 5,
    saturday: 6,
    sat: 6,
    "sat.": 6,
};

export const FULL_MONTH_NAME_DICTIONARY: { [word: string]: number } = {
    january: 1,
    february: 2,
    march: 3,
    april: 4,
    may: 5,
    june: 6,
    july: 7,
    august: 8,
    september: 9,
    october: 10,
    november: 11,
    december: 12,
};

export const MONTH_DICTIONARY: { [word: string]: number } = {
    ...FULL_MONTH_NAME_DICTIONARY,
    jan: 1,
    "jan.": 1,
    feb: 2,
    "feb.": 2,
    mar: 3,
    "mar.": 3,
    apr: 4,
    "apr.": 4,
    jun: 6,
    "jun.": 6,
    jul: 7,
    "jul.": 7,
    aug: 8,
    "aug.": 8,
    sep: 9,
    "sep.": 9,
    sept: 9,
    "sept.": 9,
    oct: 10,
    "oct.": 10,
    nov: 11,
    "nov.": 11,
    dec: 12,
    "dec.": 12,
};

const DIGIT_WORD_DICTIONARY: { [word: string]: number } = {
    one: 1,
    two: 2,
    three: 3,
    four: 4,
    five: 5,
    six: 6,
    seven: 7,
    eight: 8,
    nine: 9,
};

const TENS_WORD_DICTIONARY: { [word: string]: number } = {
    twenty: 20,
    thirty: 30,
    forty: 40,
    fifty: 50,
    sixty: 60,
    seventy: 70,
    eighty: 80,
    ninety: 90,
};

const TEEN_WORD_DICTIONARY = {
    ten: 10,
    eleven: 11,
    twelve: 12,
    thirteen: 13,
    fourteen: 14,
    fifteen: 15,
    sixteen: 16,
    seventeen: 17,
    eighteen: 18,
    nineteen: 19,
};

export const INTEGER_WORD_DICTIONARY: { [word: string]: number } = {
    ...DIGIT_WORD_DICTIONARY,
    ...TEEN_WORD_DICTIONARY,
    ...TENS_WORD_DICTIONARY,
};

export const ORDINAL_WORD_DICTIONARY: { [word: string]: number } = {
    first: 1,
    second: 2,
    third: 3,
    fourth: 4,
    fifth: 5,
    sixth: 6,
    seventh: 7,
    eighth: 8,
    ninth: 9,
    tenth: 10,
    eleventh: 11,
    twelfth: 12,
    thirteenth: 13,
    fourteenth: 14,
    fifteenth: 15,
    sixteenth: 16,
    seventeenth: 17,
    eighteenth: 18,
    nineteenth: 19,
    twentieth: 20,
    "twenty first": 21,
    "twenty-first": 21,
    "twenty second": 22,
    "twenty-second": 22,
    "twenty third": 23,
    "twenty-third": 23,
    "twenty fourth": 24,
    "twenty-fourth": 24,
    "twenty fifth": 25,
    "twenty-fifth": 25,
    "twenty sixth": 26,
    "twenty-sixth": 26,
    "twenty seventh": 27,
    "twenty-seventh": 27,
    "twenty eighth": 28,
    "twenty-eighth": 28,
    "twenty ninth": 29,
    "twenty-ninth": 29,
    "thirtieth": 30,
    "thirty first": 31,
    "thirty-first": 31,
};

export const TIME_UNIT_DICTIONARY_NO_ABBR: { [word: string]: Timeunit } = {
    second: "second",
    seconds: "second",
    minute: "minute",
    minutes: "minute",
    hour: "hour",
    hours: "hour",
    day: "day",
    days: "day",
    week: "week",
    weeks: "week",
    month: "month",
    months: "month",
    quarter: "quarter",
    quarters: "quarter",
    year: "year",
    years: "year",
};

export const TIME_UNIT_DICTIONARY: { [word: string]: Timeunit } = {
    s: "second",
    sec: "second",
    second: "second",
    seconds: "second",
    m: "minute",
    min: "minute",
    mins: "minute",
    minute: "minute",
    minutes: "minute",
    h: "hour",
    hr: "hour",
    hrs: "hour",
    hour: "hour",
    hours: "hour",
    d: "day",
    day: "day",
    days: "day",
    w: "week",
    week: "week",
    weeks: "week",
    mo: "month",
    mon: "month",
    mos: "month",
    month: "month",
    months: "month",
    qtr: "quarter",
    quarter: "quarter",
    quarters: "quarter",
    y: "year",
    yr: "year",
    year: "year",
    years: "year",
    // Also, merge the entries from the full-name dictionary.
    // We leave the duplicated entries for readability.
    ...TIME_UNIT_DICTIONARY_NO_ABBR,
};

//-----------------------------

const NUMBER_SEPARATOR = "(?:[ \\t\\u00a0]{1,3}|[\\u2010\\u2011-])";
const NUMBER_SEPARATOR_REGEX = new RegExp(NUMBER_SEPARATOR, "g");
const COMPOUND_INTEGER_PATTERN = `${matchAnyPattern(TENS_WORD_DICTIONARY)}${NUMBER_SEPARATOR}${matchAnyPattern(DIGIT_WORD_DICTIONARY)}`;
const BELOW_HUNDRED_PATTERN = `(?:${COMPOUND_INTEGER_PATTERN}|${matchAnyPattern(INTEGER_WORD_DICTIONARY)})`;
const HUNDREDS_PATTERN = `(?:a|${matchAnyPattern(DIGIT_WORD_DICTIONARY)})${NUMBER_SEPARATOR}hundred(?:${NUMBER_SEPARATOR}(?:and${NUMBER_SEPARATOR})?${BELOW_HUNDRED_PATTERN})?`;
const INTEGER_WORD_PATTERN = `(?:${HUNDREDS_PATTERN}|${BELOW_HUNDRED_PATTERN})\\b`;
export const NUMBER_PATTERN = `(?:(?:${INTEGER_WORD_PATTERN}|[0-9]+)(?:\\s{1,2}and\\s{1,2}an?\\s{1,2}half)?|[0-9]+\\.[0-9]+|half(?:\\s{0,2}an?)?|an?\\s{1,2}half|an?\\b(?:\\s{0,2}few)?|few|several|the|a?\\s{0,2}couple\\s{0,2}(?:of)?)`;

export function parseNumberPattern(match: string): number {
    const num = match.toLowerCase().replace(NUMBER_SEPARATOR_REGEX, " ");
    const andAHalfMatch = num.match(/\s+and\s+an?\s+half$/);
    if (andAHalfMatch) {
        return parseNumberPattern(num.slice(0, andAHalfMatch.index)) + 0.5;
    }
    if (INTEGER_WORD_DICTIONARY[num] !== undefined) {
        return INTEGER_WORD_DICTIONARY[num];
    } else if (num === "a" || num === "an" || num == "the") {
        return 1;
    } else if (num.match(/few/)) {
        return 3;
    } else if (num.match(/half/)) {
        return 0.5;
    } else if (num.match(/couple/)) {
        return 2;
    } else if (num.match(/several/)) {
        return 7;
    } else if (num.includes(" hundred")) {
        const [hundreds, rest] = num.split(/ hundred(?: and)? ?/);
        return parseNumberPattern(hundreds) * 100 + (rest ? parseNumberPattern(rest) : 0);
    } else if (num.includes(" ")) {
        const [tens, ones] = num.split(" ");
        return TENS_WORD_DICTIONARY[tens] + DIGIT_WORD_DICTIONARY[ones];
    }

    return parseFloat(num);
}

//-----------------------------

export const ORDINAL_NUMBER_PATTERN = `(?:${matchAnyPattern(ORDINAL_WORD_DICTIONARY)}|[0-9]{1,2}(?:st|nd|rd|th)?)`;
export function parseOrdinalNumberPattern(match: string): number {
    let num = match.toLowerCase();
    if (ORDINAL_WORD_DICTIONARY[num] !== undefined) {
        return ORDINAL_WORD_DICTIONARY[num];
    }

    num = num.replace(/(?:st|nd|rd|th)$/i, "");
    return parseInt(num);
}

//-----------------------------

export const YEAR_PATTERN = `(?:[1-9][0-9]{0,3}\\s{0,2}(?:BE|AD|BC|BCE|CE)|[1-9][0-9]{3}|[0-9]{2}(?!\\w|:\\d|\\s+(?:am|pm|o\\s*clock|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)))`;
export function parseYear(match: string): number {
    if (/BE/i.test(match)) {
        // Buddhist Era
        match = match.replace(/BE/i, "");
        return parseInt(match) - 543;
    }

    if (/BCE?/i.test(match)) {
        // Before Christ, Before Common Era
        match = match.replace(/BCE?/i, "");
        return -parseInt(match);
    }

    if (/(AD|CE)/i.test(match)) {
        // Anno Domini, Common Era
        match = match.replace(/(AD|CE)/i, "");
        return parseInt(match);
    }

    const rawYearNumber = parseInt(match);
    return findMostLikelyADYear(rawYearNumber);
}

//-----------------------------

const SINGLE_TIME_UNIT_PATTERN = `(${NUMBER_PATTERN})\\s{0,3}(${matchAnyPattern(TIME_UNIT_DICTIONARY)})`;
const SINGLE_TIME_UNIT_REGEX = new RegExp(SINGLE_TIME_UNIT_PATTERN, "i");

const SINGLE_TIME_UNIT_NO_ABBR_PATTERN = `(${NUMBER_PATTERN})\\s{0,3}(${matchAnyPattern(
    TIME_UNIT_DICTIONARY_NO_ABBR
)})`;

const TIME_UNIT_CONNECTOR_PATTERN = `\\s{0,5},?(?:\\s*and)?\\s{0,5}`;

export const TIME_UNITS_PATTERN = repeatedTimeunitPattern(
    `(?:(?:about|around)\\s{0,3})?`,
    SINGLE_TIME_UNIT_PATTERN,
    TIME_UNIT_CONNECTOR_PATTERN
);
export const TIME_UNITS_NO_ABBR_PATTERN = repeatedTimeunitPattern(
    `(?:(?:about|around)\\s{0,3})?`,
    SINGLE_TIME_UNIT_NO_ABBR_PATTERN,
    TIME_UNIT_CONNECTOR_PATTERN
);

const NUMBER_WORD_START = new RegExp(`^${INTEGER_WORD_PATTERN}`, "i");
// Guard against a smaller quantity at the end of an unsupported number.
const COMPLETE_NUMBER_WORD = `(?:${COMPOUND_INTEGER_PATTERN}|${matchAnyPattern(TEEN_WORD_DICTIONARY)})`;
const NUMBER_WORD_GAP = "[\\s\\u2010\\u2011-]{1,3}";
const OTHER_NUMBER_WORDS = "zero|hundred|thousand|million|billion";
const NUMBER_WORD_END = new RegExp(
    `\\b(?:${COMPLETE_NUMBER_WORD}|${matchAnyPattern(TENS_WORD_DICTIONARY)}|${OTHER_NUMBER_WORDS})(?:${NUMBER_WORD_GAP}and)?${NUMBER_WORD_GAP}$`,
    "i"
);
const SEPARATE_NUMBER_END = new RegExp(`\\b${COMPLETE_NUMBER_WORD}[ \\t\\u00a0]{1,3}$`, "i");
const FRACTION_PREFIX = new RegExp(
    `\\b(?:${matchAnyPattern(INTEGER_WORD_DICTIONARY)}|${OTHER_NUMBER_WORDS})\\s{1,2}and\\s{1,2}an?\\s{1,2}$`,
    "i"
);

export function parseDuration(timeunitText: string, textBefore = ""): null | Duration {
    // A rejected "two thousand thirty and a half" can be retried at "a half" or "half".
    const half = /^(an?\s{1,2})?half\b/i.exec(timeunitText);
    if (half && FRACTION_PREFIX.test(textBefore + (half[1] ?? ""))) {
        return null;
    }
    const number = textBefore && NUMBER_WORD_START.exec(timeunitText);
    if (number && NUMBER_WORD_END.test(textBefore)) {
        // A teen or a compound like twenty-one cannot absorb a following one to nineteen.
        const word = number[0].toLowerCase();
        if (!(DIGIT_WORD_DICTIONARY[word] || TEEN_WORD_DICTIONARY[word]) || !SEPARATE_NUMBER_END.test(textBefore)) {
            return null;
        }
    }

    const fragments = {};
    let remainingText = timeunitText;
    let match = SINGLE_TIME_UNIT_REGEX.exec(remainingText);
    while (match) {
        collectDateTimeFragment(fragments, match);
        remainingText = remainingText.substring(match[0].length).trim();
        match = SINGLE_TIME_UNIT_REGEX.exec(remainingText);
    }
    if (Object.keys(fragments).length == 0) {
        return null;
    }
    return fragments as Duration;
}

function collectDateTimeFragment(fragments, match) {
    if (match[0].match(/^[a-zA-Z]+$/)) {
        return;
    }
    const num = parseNumberPattern(match[1]);
    const unit = TIME_UNIT_DICTIONARY[match[2].toLowerCase()];
    fragments[unit] = num;
}
