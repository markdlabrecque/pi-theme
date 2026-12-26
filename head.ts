// The theme before the page's first paint: a head script, on every page, that puts the style this browser last saw on
// `<html>`. The plugins' stylesheets are in the page's head too, so the first frame is the theme's.

import { REMEMBERED_STYLE, STYLE_ATTRIBUTE } from "./style.ts";
import { THEME_ABOUTS } from "./themes/about.ts";

/** The head script (see the file's head). */
export const STYLE_HEAD_SCRIPT = `(() => {
	let style;
	try {
		style = localStorage.getItem(${JSON.stringify(REMEMBERED_STYLE)});
	} catch {
		return;
	}
	if (${JSON.stringify(THEME_ABOUTS.map(({ id }) => id))}.includes(style))
		document.documentElement.setAttribute(${JSON.stringify(STYLE_ATTRIBUTE)}, style);
})();`;
