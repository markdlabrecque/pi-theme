// The page's part: the Style row in the person's settings, the theme in effect, and what it mounts.

import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import { pageHold } from "@earendil-works/pi-roam/v1/web";
import { messages as chromeMessages } from "@earendil-works/pi-roam/v1/web/chrome";
import { preferenceView } from "@earendil-works/pi-roam/v1/web/preferences";
import { contributeActiveTheme } from "./active.ts";
import { ThemeHold } from "./hold.tsx";
import { messages } from "./messages.ts";
import { ThemeStyle } from "./style.ts";
import { StylePicker } from "./switcher.tsx";
import { THEMES } from "./themes/index.ts";

export default defineFacet((host, self) => {
	// One contribution a facet: the switcher's texts and every theme's.
	self.contribute(Translations, [
		...messages.translations,
		...THEMES.flatMap(({ translations = [] }) => translations),
	]);
	preferenceView(self, {
		preference: ThemeStyle,
		title: messages.message("style"),
		description: messages.message("styleLine"),
		// The chrome's own group, by its text in every language: both plugins' rows stand under one heading.
		group: chromeMessages.message("appearance"),
		component: StylePicker,
	});
	contributeActiveTheme(host, THEMES);
	pageHold(self, ThemeHold);
});
