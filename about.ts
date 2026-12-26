// What a theme says of itself without any page code: its name, its canvas and its swatch. The server puts the canvas
// into the page's head, the settings row draws the swatch. Each theme's is `themes/<id>/about.ts`.

import type { ThemeId } from "./style.ts";

/** A colour per scheme, as CSS writes it. */
export type SchemeColors = { readonly light: string; readonly dark: string };

/** A theme's facts (see the file's head). */
export type ThemeAbout = {
	readonly id: ThemeId;
	/** Its name as people read it; a proper name, the same in every language. */
	readonly name: string;
	/** The colour behind everything: the first frame's background, and the browser's bar on a phone. Hex. */
	readonly canvas: SchemeColors;
	/** The settings row's miniature, any CSS background each. */
	readonly swatch: {
		readonly rail: SchemeColors;
		readonly message: SchemeColors;
		readonly accent: SchemeColors;
	};
};
