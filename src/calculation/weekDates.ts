import { ParsingComponents, ReferenceWithTimezone } from "../results";

/**
 * ISO 8601 week date representation.
 * - `year`: ISO week-year (may differ from calendar year around Jan 1)
 * - `week`: ISO week number (1..53)
 * - `weekday`: ISO weekday (1 = Monday .. 7 = Sunday). Optional when representing a whole week.
 */
export interface ISOWeekDate {
    year: number;
    week: number;
    weekday?: number;
}

/**
 * Convert a Date or ReferenceWithTimezone to its ISO 8601 week date.
 */
export function weekDateFromReference(date: Date | ReferenceWithTimezone): ISOWeekDate {
    const refDate = date instanceof ReferenceWithTimezone ? date.getDateWithAdjustedTimezone() : date;
    const year = refDate.getFullYear();
    const month = refDate.getMonth();
    const day = refDate.getDate();

    const utc = new Date(Date.UTC(year, month, day, 12));
    utc.setUTCFullYear(year);

    const isoWeekday = utc.getUTCDay() || 7; // Mon=1 .. Sun=7

    // ISO week-year is the calendar year containing the Thursday of this week
    const thursday = new Date(utc.getTime());
    thursday.setUTCDate(thursday.getUTCDate() + (4 - isoWeekday));
    const isoYear = thursday.getUTCFullYear();

    // Week 1 is the week containing Jan 4 of isoYear
    const jan4 = new Date(Date.UTC(isoYear, 0, 4, 12));
    jan4.setUTCFullYear(isoYear);
    const jan4IsoWeekday = jan4.getUTCDay() || 7;

    const week1Monday = new Date(jan4.getTime());
    week1Monday.setUTCDate(week1Monday.getUTCDate() - (jan4IsoWeekday - 1));

    const thisMonday = new Date(utc.getTime());
    thisMonday.setUTCDate(thisMonday.getUTCDate() - (isoWeekday - 1));

    const week = Math.round((thisMonday.getTime() - week1Monday.getTime()) / (7 * 86400000)) + 1;
    return { year: isoYear, week, weekday: isoWeekday };
}

/**
 * Convert an ISO 8601 week date to a local Date at 12:00:00, or null if invalid
 * (e.g. week 53 in a 52-week year, or out-of-range week/weekday).
 */
export function fromISOWeekDate(weekDate: ISOWeekDate): Date | null {
    const { year, week } = weekDate;
    const weekday = weekDate.weekday ?? 1;

    if (!Number.isInteger(year) || !Number.isInteger(week) || !Number.isInteger(weekday)) {
        return null;
    }
    if (week < 1 || week > 53 || weekday < 1 || weekday > 7) {
        return null;
    }

    const jan4 = new Date(Date.UTC(year, 0, 4, 12));
    jan4.setUTCFullYear(year);
    const jan4IsoWeekday = jan4.getUTCDay() || 7;

    const monday = new Date(jan4.getTime());
    monday.setUTCDate(monday.getUTCDate() - (jan4IsoWeekday - 1) + (week - 1) * 7);

    // Validate that week 53 actually exists in `year` by checking Thursday's calendar year
    const thursday = new Date(monday.getTime());
    thursday.setUTCDate(thursday.getUTCDate() + 3);
    if (thursday.getUTCFullYear() !== year) {
        return null;
    }

    const target = new Date(monday.getTime());
    target.setUTCDate(target.getUTCDate() + (weekday - 1));

    const local = new Date(target.getUTCFullYear(), target.getUTCMonth(), target.getUTCDate(), 12);
    local.setFullYear(target.getUTCFullYear());
    return local;
}

/**
 * Convert an ISO 8601 week date to ParsingComponents, or null if the week date is invalid.
 * If `weekday` is specified, it is assigned as certain; otherwise Monday is used with `weekday` implied.
 */
export function toParsingComponents(
    weekDate: ISOWeekDate,
    reference?: ReferenceWithTimezone
): ParsingComponents | null {
    const date = fromISOWeekDate(weekDate);
    if (!date) {
        return null;
    }

    const components = new ParsingComponents(reference ?? new ReferenceWithTimezone(), {
        year: date.getFullYear(),
        month: date.getMonth() + 1,
        day: date.getDate(),
    });
    if (weekDate.weekday != null) {
        components.assign("weekday", date.getDay());
    } else {
        components.imply("weekday", date.getDay());
    }
    return components;
}
