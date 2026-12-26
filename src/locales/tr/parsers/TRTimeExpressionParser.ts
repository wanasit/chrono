import { ParsingContext } from "../../../chrono";
import { ParsingComponents, ParsingResult } from "../../../results";
import { Meridiem } from "../../../types";
import * as references from "../../../common/casualReferences";
import { matchAnyPattern } from "../../../utils/pattern";
import { INTEGER_WORD_DICTIONARY, lower, parseNumber, RIGHT_BOUNDARY, turkishPattern } from "../constants";
import AbstractTRParser from "./AbstractTRParser";

const DAY_PART = "gece yarısı|sabah|öğleden sonra|öğlen|öğle|akşam|gece";
const WORD = matchAnyPattern(INTEGER_WORD_DICTIONARY);
const SUFFIX = "['’]?(?:de|da|te|ta)";
// A written number is an hour only after "saat" or with a suffix: "saat üç", "yedide".
const HOUR = `2[0-3]|[01]?\\d|(?<=saat\\s*)(?:${WORD}|dörd)|(?:${WORD})(?=\\s*buçuk|${SUFFIX}(?!\\p{L}))`;

// Every part is optional, so the lookahead keeps the pattern from matching an empty string.
const PATTERN = turkishPattern(
    `(?=[\\p{L}\\d])` +
        `(?:(?:bu\\s+)?(${DAY_PART})(?:leyin|ları|üzeri|ye|si|ı|i)?\\s*)?` +
        `(saat\\s*)?` +
        `(?:(${HOUR})(?:([:.])([0-5]\\d))?)?` +
        // "3'ü çeyrek geçe", "4'e on kala"
        `(?:['’]?(?:yi|yı|yu|yü|ye|ya|i|ı|u|ü|e|a)\\s*(çeyrek|[0-5]?\\d|${WORD})(?:\\s*dakika)?\\s*(geçe|geçiyor|kala|var))?` +
        `(\\s*buçuk(?:ta)?)?` +
        `(['’]?(?:de|da|te|ta)|['’](?:e|a|ye|ya))?` +
        // "saat 10 ile 12 arası"
        `(?:\\s*(?:-|–|ile)\\s*([01]?\\d|2[0-3])(?=\\s*arası))?` +
        `(?![.:/]\\d)${RIGHT_BOUNDARY}`
);

export default class TRTimeExpressionParser extends AbstractTRParser {
    constructor(private readonly strictMode = false) {
        super();
    }

    innerPattern(): RegExp {
        return PATTERN;
    }

    innerExtract(context: ParsingContext, match: RegExpMatchArray): ParsingComponents | ParsingResult | null {
        const [text, partText, clock, hourText, separator, minuteText, offsetText, direction, half, suffix, endText] =
            match;
        const part = partText ? lower(partText) : null;

        if (hourText === undefined) {
            // Only a part of the day: "sabah", "akşam"
            return part && !clock && !half && !this.strictMode ? this.dayPartOnly(context, part) : null;
        }
        // Without "saat" or a part of the day, only "14:30" is clearly a time.
        if (!part && !clock && separator !== ":") {
            // Skip what matched, so the digits are not retried from the middle.
            match.index = match.index + text.length - 1;
            return null;
        }
        // "akşam 2 ekmek" counts something; the hour needs "saat", a suffix or nothing after it.
        const rest = context.text.substring(match.index + text.length);
        const bare = !clock && !suffix && !separator && !half && !direction && !endText;
        if (bare && part && !this.strictMode && /^\s*(?!gibi|sularında|civarı|arası|ile)\p{L}/iu.test(rest)) {
            const partOnly = text.substring(0, text.lastIndexOf(hourText)).trim();
            const result = context.createParsingResult(match.index, partOnly);
            result.start = this.dayPartOnly(context, part);
            return result;
        }

        let hour = lower(hourText) === "dörd" ? 4 : parseNumber(hourText);
        let minute = minuteText ? parseInt(minuteText) : half ? 30 : 0;
        hour = this.applyDayPart(hour, part);
        if (direction) {
            const offset = lower(offsetText) === "çeyrek" ? 15 : parseNumber(offsetText);
            if (lower(direction).startsWith("geç")) {
                minute = offset;
            } else {
                hour = (hour + 23) % 24;
                minute = 60 - offset;
            }
        }

        const component = context.createParsingComponents();
        component.assign("hour", hour);
        component.assign("minute", minute);
        if (part || hour > 12) {
            component.assign("meridiem", hour < 12 ? Meridiem.AM : Meridiem.PM);
        }
        if (!endText) {
            return component;
        }

        const result = context.createParsingResult(match.index, text);
        result.start = component;
        result.end = component.clone();
        result.end.assign("hour", this.applyDayPart(parseInt(endText), part));
        result.end.assign("minute", 0);
        return result;
    }

    private applyDayPart(hour: number, part: string | null): number {
        if ((part === "akşam" || part === "öğleden sonra") && hour < 12) {
            return hour + 12;
        }
        if ((part === "öğlen" || part === "öğle") && hour < 6) {
            return hour + 12;
        }
        if (part === "gece" && hour >= 7 && hour < 12) {
            return hour + 12;
        }
        if ((part === "gece" || part === "sabah" || part === "gece yarısı") && hour === 12) {
            return 0;
        }
        return hour;
    }

    private dayPartOnly(context: ParsingContext, part: string): ParsingComponents {
        switch (part) {
            case "gece yarısı":
                return references.midnight(context.reference);
            case "sabah":
                return references.morning(context.reference);
            case "öğleden sonra":
                return references.afternoon(context.reference);
            case "öğle":
            case "öğlen":
                return references.noon(context.reference);
            case "akşam":
                return references.evening(context.reference);
            default: {
                // Only the hour: the day comes from "dün", "yarın" or a weekday next to it.
                const component = context.createParsingComponents();
                component.imply("hour", 22);
                component.imply("minute", 0);
                component.imply("meridiem", Meridiem.PM);
                return component;
            }
        }
    }
}
