import { Filter } from "../../../common/abstractRefiners";
import { ParsingResult } from "../../../results";

export default class ENUnlikelyFormatFilter extends Filter {
    // Trimming the whole text for every result is quadratic on inputs with
    // many matches, so cache it per parsing context.
    private trimmedTextCache = new WeakMap<object, string>();

    constructor() {
        super();
    }

    isValid(context, result: ParsingResult): boolean {
        const text = result.text.trim();

        // If the result is consists of the whole text (e.g. "2024", "May", etc),
        // then it is unlikely to be a date.
        let trimmedText = this.trimmedTextCache.get(context);
        if (trimmedText === undefined) {
            trimmedText = context.text.trim();
            this.trimmedTextCache.set(context, trimmedText);
        }
        if (text === trimmedText) {
            return true;
        }

        // In English, the word "may" is a month name, but it is also a modal verb.
        // Check if the text before "may" follows some allowed patterns.
        if (text.toLowerCase() === "may") {
            if (!precededByIn(context.text, result.index)) {
                context.debug(() => {
                    console.log(`Removing unlikely result: ${result}`);
                });

                return false;
            }
        }

        // In English, "the second" could refer to the ordinal number or timeunit.
        if (text.toLowerCase().endsWith("the second")) {
            if (hasNonSpaceAfter(context.text, result.index + result.text.length)) {
                context.debug(() => {
                    console.log(`Removing unlikely result: ${result}`);
                });
            }
            return false;
        }

        return true;
    }
}

// Equivalent to context.text.substring(0, index).trim().match(/\b(in)$/i),
// without copying the whole preceding text.
function precededByIn(text: string, index: number): boolean {
    let end = index;
    while (end > 0 && /\s/.test(text[end - 1])) {
        end--;
    }
    if (end < 2 || text.substring(end - 2, end).toLowerCase() !== "in") {
        return false;
    }
    return end === 2 || !/\w/.test(text[end - 3]);
}

function hasNonSpaceAfter(text: string, index: number): boolean {
    for (let i = index; i < text.length; i++) {
        if (!/\s/.test(text[i])) {
            return true;
        }
    }
    return false;
}

