import { matchAnyPattern, repeatedTimeunitPattern } from "../../utils/pattern";
import { Duration } from "../../calculation/duration";
import { findMostLikelyADYear } from "../../calculation/years";
import { Timeunit } from "../../types";

// "\W" treats ç, ğ, ı, ö, ş and ü as word breaks, so Turkish needs Unicode boundaries.
export const LEFT_BOUNDARY = "([^\\p{L}\\p{N}_]|^)";
export const RIGHT_BOUNDARY = "(?=[^\\p{L}\\p{N}_]|$)";

/**
 * The "i" flag does not pair İ with i or I with ı. Expands those letters into character classes.
 * Only call it on pattern sources that don't already use "i" or "ı" inside a character class.
 */
export function turkishPattern(source: string): RegExp {
    return new RegExp(source.replace(/i/g, "[iİ]").replace(/ı/g, "[ıI]"), "iu");
}

export function lower(text: string): string {
    return text.toLocaleLowerCase("tr").replace(/\s+/g, " ");
}

export const WEEKDAY_DICTIONARY: { [word: string]: number } = {
    "pazartesi": 1,
    "salı": 2,
    "çarşamba": 3,
    "perşembe": 4,
    "cuma": 5,
    "cumartesi": 6,
    "pazar": 0,
};

export const MONTH_DICTIONARY: { [word: string]: number } = {
    "ocak": 1,
    "şubat": 2,
    "mart": 3,
    "nisan": 4,
    "mayıs": 5,
    "haziran": 6,
    "temmuz": 7,
    "ağustos": 8,
    "eylül": 9,
    "ekim": 10,
    "kasım": 11,
    "aralık": 12,
};

const ONES = ["bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"];
const TENS = ["on", "yirmi", "otuz", "kırk", "elli"];

// 1-59, including compounds such as "yirmi beş"
export const INTEGER_WORD_DICTIONARY: { [word: string]: number } = { "yarım": 0.5 };
ONES.forEach((one, i) => (INTEGER_WORD_DICTIONARY[one] = i + 1));
TENS.forEach((ten, t) => {
    INTEGER_WORD_DICTIONARY[ten] = (t + 1) * 10;
    ONES.forEach((one, i) => (INTEGER_WORD_DICTIONARY[`${ten} ${one}`] = (t + 1) * 10 + i + 1));
});

export const TIME_UNIT_DICTIONARY: { [word: string]: Timeunit } = {
    "saniye": "second",
    "dakika": "minute",
    "dk": "minute",
    "saat": "hour",
    "gün": "day",
    "hafta": "week",
    "ay": "month",
    "yıl": "year",
    "sene": "year",
};

export const NUMBER_PATTERN = `(?:${matchAnyPattern(INTEGER_WORD_DICTIONARY)}|\\d{1,4})(?:\\s*buçuk)?`;

const SINGLE_TIME_UNIT_PATTERN = `(${NUMBER_PATTERN})\\s{0,3}(${matchAnyPattern(TIME_UNIT_DICTIONARY)})`;
export const TIME_UNITS_PATTERN = repeatedTimeunitPattern("", SINGLE_TIME_UNIT_PATTERN, "\\s{0,3}(?:,|ve)?\\s{0,3}");

export function parseNumber(text: string): number {
    const [, number, half] = lower(text).match(/^(.*?)(\s*buçuk)?$/);
    const word = INTEGER_WORD_DICTIONARY[number];
    return (word !== undefined ? word : parseInt(number)) + (half ? 0.5 : 0);
}

export function parseYear(text: string): number {
    const year = parseInt(text);
    return year < 100 ? findMostLikelyADYear(year) : year;
}

export function parseDuration(text: string): Duration {
    const fragments: { [key: string]: number } = {};
    const single = turkishPattern(SINGLE_TIME_UNIT_PATTERN);
    let rest = text;
    let match = single.exec(rest);
    while (match) {
        fragments[TIME_UNIT_DICTIONARY[lower(match[2])]] = parseNumber(match[1]);
        rest = rest.substring(match.index + match[0].length);
        match = single.exec(rest);
    }
    return fragments as Duration;
}
