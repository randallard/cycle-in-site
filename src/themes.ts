// The themes this build ships (ADR-0011). Add a theme folder under themes/ and list it here.
import type { Theme } from "./core/theme.ts";
import { plain } from "../themes/plain/theme.ts";

export const THEMES: ReadonlyMap<string, Theme> = new Map([[plain.name, plain]]);
