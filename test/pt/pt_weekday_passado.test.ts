import * as chrono from "../../src";
import { testSingleCase } from "../test_util";

test("Test - 'passado' before a weekday is the last one", () => {
    // Wednesday, 11 November 2026
    testSingleCase(chrono.pt, "no passado domingo", new Date(2026, 10, 11, 10), (result) => {
        expect(result.text).toBe("passado domingo");
        expect(result.start).toBeDate(new Date(2026, 10, 8, 12));
    });

    testSingleCase(chrono.pt, "na passada sexta-feira", new Date(2026, 10, 11, 10), (result) => {
        expect(result.text).toBe("passada sexta-feira");
        expect(result.start).toBeDate(new Date(2026, 10, 6, 12));
    });
});
