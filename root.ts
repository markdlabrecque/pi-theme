// What a theme puts on the document itself: its name on `<html>` (the CSS hangs on it) and the browser's bar colour on
// a phone, for the scheme the page shows.

import type { ThemeAbout } from "./about.ts";
import { STYLE_ATTRIBUTE } from "./style.ts";

/** Marks this plugin's `theme-color` tag. */
const BAR_COLOR = "data-theme-style-color";

/** The theme on the document, changed by `show`; `close` lets go of the document, taking the theme off with `clear`. */
export type AppliedRoot = {
	readonly show: (about: ThemeAbout | undefined) => void;
	readonly close: (clear: boolean) => void;
};

/** Puts `first` on the document and keeps its bar colour with the scheme. */
export function applyRoot(first: ThemeAbout | undefined): AppliedRoot {
	const root = document.documentElement;
	let about = first;
	const draw = () => {
		if (about === undefined) root.removeAttribute(STYLE_ATTRIBUTE);
		else if (root.getAttribute(STYLE_ATTRIBUTE) !== about.id) root.setAttribute(STYLE_ATTRIBUTE, about.id);
		drawBar(about);
	};
	const device = matchMedia("(prefers-color-scheme: dark)");
	device.addEventListener("change", draw);
	// The chrome puts the person's Light or Dark on `<html>`, and its own bar colour first in the head.
	const observer = new MutationObserver(draw);
	observer.observe(root, { attributeFilter: ["data-color-scheme"] });
	draw();
	return {
		show: (next) => {
			about = next;
			draw();
		},
		close: (clear) => {
			device.removeEventListener("change", draw);
			observer.disconnect();
			if (!clear) return;
			about = undefined;
			draw();
		},
	};
}

/** The bar in `about`'s canvas for the scheme shown, its tag first in the head (the browser takes the first). */
function drawBar(about: ThemeAbout | undefined): void {
	const kept = document.head.querySelector<HTMLMetaElement>(`meta[${BAR_COLOR}]`);
	if (about === undefined) {
		kept?.remove();
		return;
	}
	const tag = kept ?? document.createElement("meta");
	tag.name = "theme-color";
	tag.content = about.canvas[shownScheme()];
	tag.setAttribute(BAR_COLOR, "");
	if (document.head.firstElementChild !== tag) document.head.prepend(tag);
}

/** The scheme the page shows: the person's, else the device's. */
export function shownScheme(): "light" | "dark" {
	const chosen = document.documentElement.dataset.colorScheme;
	if (chosen === "light" || chosen === "dark") return chosen;
	return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
