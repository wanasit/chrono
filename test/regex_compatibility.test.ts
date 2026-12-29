import * as chrono from "../src";

const NAMED_CAPTURE_GROUP_PATTERN = /\(\?<[A-Za-z_]/;

function expectNoNamedCaptureGroups(instance: chrono.Chrono) {
    const context = new chrono.ParsingContext("", null, {});
    const offendingPatterns = instance.parsers
        .map((parser) => parser.pattern(context).source)
        .filter((source) => NAMED_CAPTURE_GROUP_PATTERN.test(source));
    expect(offendingPatterns).toEqual([]);
}

test("Test - ja parsers avoid ES2018 named capture groups (#633)", () => {
    expectNoNamedCaptureGroups(chrono.ja.casual);
    expectNoNamedCaptureGroups(chrono.ja.strict);
});

test("Test - ko parsers avoid ES2018 named capture groups (#633)", () => {
    expectNoNamedCaptureGroups(chrono.ko.casual);
    expectNoNamedCaptureGroups(chrono.ko.strict);
});

test("Test - zh parsers avoid ES2018 named capture groups (#633)", () => {
    expectNoNamedCaptureGroups(chrono.zh.casual);
    expectNoNamedCaptureGroups(chrono.zh.hans.casual);
    expectNoNamedCaptureGroups(chrono.zh.hans.strict);
    expectNoNamedCaptureGroups(chrono.zh.hant.casual);
    expectNoNamedCaptureGroups(chrono.zh.hant.strict);
});
