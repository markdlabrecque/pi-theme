// Night Shift: its components and its CSS (CONTRACT.md).

import { CodingRailSections, CodingScreenTitle, RailRowView, SessionHere } from "@earendil-works/pi-roam/v1/web/coding";
import { PaneTab } from "@earendil-works/pi-roam/v1/web/layout";
import { SessionMark } from "@earendil-works/pi-roam/v1/web/sessions";
import { Transcript, WorkingMark } from "@earendil-works/pi-roam/v1/web/transcript";
import { adds, type ThemeModule, themed } from "../../theme.ts";
import { nightShift } from "./about.ts";
import { TONES } from "./monogram.ts";
import { StateMark, WorkingMoon } from "./moon.tsx";
import "./night-shift.css";
import { Row } from "./row.tsx";
import { ScreenTitle, Tab } from "./session-tab.tsx";
import { Share } from "./share.tsx";
import { Skyline } from "./skyline.tsx";
import { FollowRequests } from "./waiting.ts";
import { words } from "./words.ts";
import { TranscriptWithStrips } from "./work-strip.tsx";

/** The theme. */
export const nightShiftTheme: ThemeModule = {
	about: nightShift,
	tones: TONES,
	components: [
		themed(WorkingMark, WorkingMoon),
		themed(SessionMark, StateMark),
		themed(RailRowView, Row),
		themed(PaneTab, Tab),
		themed(CodingScreenTitle, ScreenTitle),
		themed(SessionHere, Share),
		themed(Transcript, TranscriptWithStrips),
	],
	entries: [
		adds(CodingRailSections, [
			{ slot: "header", part: "pi-theme.night-shift-skyline", order: 100, component: Skyline },
		]),
	],
	translations: words.translations,
	Hold: FollowRequests,
};
