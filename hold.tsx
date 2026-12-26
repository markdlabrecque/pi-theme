// What the theme in effect mounts for the page's life: the shown project's look on `<html>`, and its own hold.

import { usePreference } from "@earendil-works/pi-roam/v1/web/preferences";
import { useToneOnRoot } from "./project.ts";
import { ThemeStyle } from "./style.ts";
import type { ThemeModule } from "./theme.ts";
import { THEMES } from "./themes/index.ts";

/** The page's hold: nothing under Pi's own look. */
export function ThemeHold() {
	const [style] = usePreference(ThemeStyle);
	const theme = THEMES.find(({ about }) => about.id === style);
	return theme === undefined ? null : <ActiveThemeHold key={theme.about.id} theme={theme} />;
}

/** The hold of a theme in effect. */
function ActiveThemeHold({ theme }: { readonly theme: ThemeModule }) {
	useToneOnRoot(theme.tones ?? 0);
	const { Hold } = theme;
	return Hold === undefined ? null : <Hold />;
}
