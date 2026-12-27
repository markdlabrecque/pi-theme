// Overprint: a session printed in three inks (CONTRACT.md; the mockup is `concepts/editorial.html`). The person is the
// coral ink, the agent the blue one, and where they overlap, work is happening. Most of it is CSS over Pi's own parts:
// `overprint.css` (the inks and Pi's tokens), `marks.css`, `rail.css`, `transcript.css`, `composer.css`.

import { WorkingMark } from "@earendil-works/pi-roam/v1/web/transcript";
import { type ThemeModule, themed } from "../../theme.ts";
import { overprint } from "./about.ts";
import { composer } from "./composer.tsx";
import { transcript } from "./cover.tsx";
import { Discs } from "./marks.tsx";
import { messages } from "./messages.ts";
import { railRow } from "./rail.tsx";
import { STAMPS } from "./stamps.ts";
import "./overprint.css";
import "./marks.css";
import "./rail.css";
import "./transcript.css";
import "./composer.css";

/** The theme. */
export const overprintTheme: ThemeModule = {
	about: overprint,
	tones: STAMPS.length,
	components: [railRow, transcript, composer, themed(WorkingMark, Discs)],
	translations: messages.translations,
};
