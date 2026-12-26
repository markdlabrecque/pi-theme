// Overprint: its components and its CSS (CONTRACT.md).

import type { ThemeModule } from "../../theme.ts";
import { overprint } from "./about.ts";
import "./overprint.css";

/** The theme. */
export const overprintTheme: ThemeModule = { about: overprint, tones: 6, components: [], entries: [] };
