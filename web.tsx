// The page's part: the Style row in the person's settings, the theme in effect and what it mounts, and the projects'
// colours: their kind's Settings, the item in a project's menu, and the icons in the sidebar.

import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import { pageHold, thingPage } from "@earendil-works/pi-roam/v1/web";
import { messages as chromeMessages } from "@earendil-works/pi-roam/v1/web/chrome";
import { CodingRailActions, CodingRailSections } from "@earendil-works/pi-roam/v1/web/coding";
import { preferenceView } from "@earendil-works/pi-roam/v1/web/preferences";
import { useLayoutEffect } from "react";
import { contributeActiveTheme } from "./active.ts";
import { ProjectColorKind } from "./color-kind.ts";
import { ColorSettings, colorSheet, DotsIcon } from "./color-picker.tsx";
import { RailTints } from "./color-rail.tsx";
import { ThemeHold } from "./hold.tsx";
import { messages } from "./messages.ts";
import { followPiRules } from "./pi-rules.ts";
import { themePlugin } from "./plugin.ts";
import { COLOR } from "./project-color.ts";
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
	thingPage(self, ProjectColorKind, {
		title: messages.message("projectColor"),
		icon: DotsIcon,
		views: [],
		configuration: true,
		settings: { component: ColorSettings, read: COLOR },
		hiddenLine: messages.message("projectColorHidden"),
	});
	const sheet = colorSheet();
	// One hold a facet: the theme's, the sheet's and Pi's rules', which hold under Pi's own look too.
	pageHold(self, () => (
		<>
			<ThemeHold />
			<sheet.Hold />
			<PiRules />
		</>
	));
	self.contribute(CodingRailActions, [sheet.action]);
	// In the header, whose sections stand in no box of their own: this one draws nothing.
	self.contribute(CodingRailSections, [
		{ slot: "header", part: themePlugin.id("project-colors"), order: 99, component: RailTints },
	]);
});

function PiRules() {
	useLayoutEffect(followPiRules, []);
	return null;
}
