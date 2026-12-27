// The colours a project can be given: twelve, by name. Each is one hex for a light page and one for a dark one, picked
// to stand out as an icon on Pi's own look and on every theme (`test/colors.test.ts` measures it). The themes make
// their own shades of the two (`coloured`, `project.ts`). No React and no page imports: the server reads the names too.

import type { SchemeColors } from "./about.ts";

/** The colours, in the order the dots stand. */
export const PROJECT_COLORS = {
	red: { light: "#dc2626", dark: "#f87171" },
	orange: { light: "#cc5205", dark: "#fb923c" },
	amber: { light: "#a56e00", dark: "#fbbf24" },
	lime: { light: "#558300", dark: "#a3e635" },
	green: { light: "#15803d", dark: "#4ade80" },
	teal: { light: "#0a8476", dark: "#2dd4bf" },
	cyan: { light: "#0281b0", dark: "#4ccbf7" },
	blue: { light: "#2563eb", dark: "#60a5fa" },
	indigo: { light: "#5046d6", dark: "#8f97fb" },
	purple: { light: "#9333ea", dark: "#c084fc" },
	pink: { light: "#d0207a", dark: "#f472b6" },
	brown: { light: "#7d5138", dark: "#cb9a76" },
} as const satisfies Readonly<Record<string, SchemeColors>>;

/** A project's colour. */
export type ProjectColor = keyof typeof PROJECT_COLORS;

/** The colours' names, in the order the dots stand. */
export const COLOR_NAMES = Object.keys(PROJECT_COLORS) as [ProjectColor, ...ProjectColor[]];

/** What a person picks: a colour, or the project's icon and themes as they are without one. */
export type ColorChoice = "default" | ProjectColor;

/** `name` as a choice; one this version doesn't know is no colour. */
export function choiceOf(name: string): ColorChoice {
	return Object.hasOwn(PROJECT_COLORS, name) ? (name as ProjectColor) : "default";
}
