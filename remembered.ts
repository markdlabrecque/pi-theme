// The style as this browser last saw it, in the origin's `localStorage`: what a page starts with before the person's
// preference answers. A hint only.

import { REMEMBERED_STYLE, type StyleValue, ThemeStyle } from "./style.ts";

/** The style this browser last saw, else Pi's own look. */
export function rememberedStyle(): StyleValue {
	try {
		const kept = localStorage.getItem(REMEMBERED_STYLE);
		// The device's storage is a trust boundary: anything may be there.
		return kept === "airglow" || kept === "overprint" || kept === "night-shift" ? kept : ThemeStyle.default;
	} catch {
		return ThemeStyle.default;
	}
}

/** Keeps `style` for the next page's start. */
export function rememberStyle(style: StyleValue): void {
	try {
		localStorage.setItem(REMEMBERED_STYLE, style);
	} catch {
		// Storage full or refused: the next page starts in Pi's own look until the preference answers.
	}
}
