import { ParsingContext } from "../../../chrono";
import { ParsingComponents, ParsingResult } from "../../../results";
import { AbstractParserWithWordBoundaryChecking } from "../../../common/parsers/AbstractParserWithWordBoundary";
import { Meridiem } from "../../../types";
import { assignSimilarDate, implySimilarTime } from "../../../utils/dates";

/*
 * Find combined words
 * - morgenochtend
 * - morgenmiddag
 * - morgennamiddag
 * - morgenavond
 * - morgennacht
 * - vanochtend
 * - vanmiddag
 * - vannamiddag
 * - vanavond
 * - vannacht
 * - gisterenochtend
 * - gisterenmiddag
 * - gisterennamiddag
 * - gisterenavond
 * - gisterennacht
 * */

const DATE_GROUP = 1;
const TIME_OF_DAY_GROUP = 2;

export default class NLCasualDateTimeParser extends AbstractParserWithWordBoundaryChecking {
    innerPattern(context: ParsingContext): RegExp {
        return /(gisteren|morgen|van)(ochtend|middag|namiddag|avond|nacht)(?=\W|$)/i;
    }

    innerExtract(context: ParsingContext, match: RegExpMatchArray): ParsingComponents | ParsingResult {
        const dateText = match[DATE_GROUP].toLowerCase();
        const timeText = match[TIME_OF_DAY_GROUP].toLowerCase();
        const component = context.createParsingComponents();
        const targetDate = context.refDate;

        switch (dateText) {
            case "gisteren":
                const previousDay = new Date(targetDate.getTime());
                previousDay.setDate(previousDay.getDate() - 1);
                assignSimilarDate(component, previousDay);
                break;
            case "van":
                assignSimilarDate(component, targetDate);
                break;
            case "morgen":
                const nextDay = new Date(targetDate.getTime());
                nextDay.setDate(nextDay.getDate() + 1);
                assignSimilarDate(component, nextDay);
                implySimilarTime(component, nextDay);
                break;
        }

        switch (timeText) {
            case "ochtend":
                component.imply("meridiem", Meridiem.AM);
                component.imply("hour", 6);
                component.addTag("casualReference/morning");
                break;
            case "middag":
                component.imply("meridiem", Meridiem.PM);
                component.imply("hour", 12);
                component.addTag("casualReference/afternoon");
                break;
            case "namiddag":
                component.imply("meridiem", Meridiem.PM);
                component.imply("hour", 15);
                component.addTag("casualReference/afternoon");
                break;

            case "avond":
                component.imply("meridiem", Meridiem.PM);
                component.imply("hour", 20);
                component.addTag("casualReference/evening");
                break;
        }

        return component;
    }
}
