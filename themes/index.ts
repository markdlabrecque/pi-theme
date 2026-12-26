// Every theme, as the page loads them.

import type { ThemeModule } from "../theme.ts";
import { airglowTheme } from "./airglow/index.tsx";
import { nightShiftTheme } from "./night-shift/index.tsx";
import { overprintTheme } from "./overprint/index.tsx";

/** The themes, in the order offered. */
export const THEMES: readonly ThemeModule[] = [airglowTheme, overprintTheme, nightShiftTheme];
