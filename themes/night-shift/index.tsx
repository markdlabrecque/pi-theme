// Night Shift: its components and its CSS (CONTRACT.md).

import type { ThemeModule } from "../../theme.ts";
import { nightShift } from "./about.ts";
import "./night-shift.css";

/** The theme. */
export const nightShiftTheme: ThemeModule = { about: nightShift, tones: 4, components: [], entries: [] };
