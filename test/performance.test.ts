import * as chrono from "../src";

test("parsing many repeated matches does not slow down quadratically", () => {
    const text = "tomorrow ".repeat(8000);
    const start = Date.now();
    const results = chrono.parse(text, new Date(2026, 0, 1));
    const elapsed = Date.now() - start;
    expect(results.length).toBe(8000);
    expect(results[0].index).toBe(0);
    expect(results[7999].index).toBe(7999 * "tomorrow ".length);
    // Before the fix this took ~1500ms on the development machine and grew
    // with the square of the input length.
    expect(elapsed).toBeLessThan(1000);
});

test("adjacent matches are still found", () => {
    const results = chrono.parse("tomorrow,tomorrow", new Date(2026, 0, 1));
    expect(results.length).toBe(2);
    expect(results[1].index).toBe(9);
    expect(results[1].text).toBe("tomorrow");
});

test("N days before/after prefix still applies after a long text", () => {
    const text = `${"filler ".repeat(100)}3 days before tomorrow`;
    const results = chrono.parse(text, new Date(2026, 0, 10));
    expect(results.length).toBe(1);
    expect(results[0].text).toBe("3 days before tomorrow");
    expect(results[0].start.date().getDate()).toBe(8);
});
