import { AbstractParserWithWordBoundaryChecking } from "../../../common/parsers/AbstractParserWithWordBoundary";
import { LEFT_BOUNDARY } from "../constants";

export default abstract class AbstractTRParser extends AbstractParserWithWordBoundaryChecking {
    patternLeftBoundary(): string {
        return LEFT_BOUNDARY;
    }
}
