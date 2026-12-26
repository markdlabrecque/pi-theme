// Airglow: its components and its CSS (CONTRACT.md). The night glows where agents work: one horizon behind the whole
// window (`sky.tsx`), a planet per project in the rail (`rail.tsx`), a bar in the project's colours under each run
// (`chat.css`). The CSS says the rest: `airglow.css` has the tokens, each other file one part of the window.

import { messages as codingMessages } from "@earendil-works/pi-roam/v1/coding";
import {
	CodingRailSections,
	CodingScreenTitle,
	RailRowView,
	StartComposer,
} from "@earendil-works/pi-roam/v1/web/coding";
import { PaneTab } from "@earendil-works/pi-roam/v1/web/layout";
import { TranscriptDock } from "@earendil-works/pi-roam/v1/web/transcript";
import { adds, type ThemeModule, themed } from "../../theme.ts";
import { airglow } from "./about.ts";
import { PlanetRow } from "./rail.tsx";
import { Horizon, SkyDock, SkyStart } from "./sky.tsx";
import { ScreenTitle, SessionTab } from "./tab.tsx";
import { SKIES } from "./tones.ts";
import "./airglow.css";
import "./sky.css";
import "./rail.css";
import "./chat.css";
import "./composer.css";
import "./panes.css";

/** The theme. */
export const airglowTheme: ThemeModule = {
	about: airglow,
	tones: SKIES,
	components: [
		themed(TranscriptDock, SkyDock),
		themed(StartComposer, SkyStart),
		themed(RailRowView, PlanetRow),
		themed(PaneTab, SessionTab),
		themed(CodingScreenTitle, ScreenTitle),
	],
	entries: [
		// The tree's heading, right above it (Places is 50): the section itself draws nothing.
		adds(CodingRailSections, [
			{
				slot: "body",
				part: "pi-theme.airglow-heading",
				order: 49,
				title: codingMessages.message("rail"),
				component: () => null,
			},
		]),
	],
	Hold: Horizon,
};
