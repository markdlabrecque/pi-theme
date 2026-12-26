// Airglow: its components and its CSS (CONTRACT.md).

import type { ThemeModule } from "../../theme.ts";
import { airglow } from "./about.ts";
import "./airglow.css";

/** The theme. */
export const airglowTheme: ThemeModule = { about: airglow, tones: 3, components: [], entries: [] };
