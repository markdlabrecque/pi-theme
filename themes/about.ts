// Every theme's facts, in the order the settings row offers them.

import type { ThemeAbout } from "../about.ts";
import { airglow } from "./airglow/about.ts";
import { nightShift } from "./night-shift/about.ts";
import { overprint } from "./overprint/about.ts";

/** The themes, in the order offered. */
export const THEME_ABOUTS: readonly ThemeAbout[] = [airglow, overprint, nightShift];
