// The theme's own words: the cover's line. A catalog of its own beside the plugin's (`messages.ts` above).

import { formatTime } from "@earendil-works/pi-roam/v1";
import { themePlugin } from "../../plugin.ts";

const CLOCK: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit", hourCycle: "h23" };
const DAY: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" };
const DAY_IN_YEAR: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" };

export const messages = themePlugin.messages(
	{
		en: {
			startedToday: (at: number) => `Started at ${formatTime(at, CLOCK)}`,
			startedThisYear: (at: number) => `Started ${formatTime(at, DAY)}`,
			startedBefore: (at: number) => `Started ${formatTime(at, DAY_IN_YEAR)}`,
			startedOn: (started: string, machine: string) => `${started}, on ${machine}`,
			on: (machine: string) => `On ${machine}`,
		},
		de: {
			startedToday: (at: number) => `Begonnen um ${formatTime(at, CLOCK)}`,
			startedThisYear: (at: number) => `Begonnen am ${formatTime(at, DAY)}`,
			startedBefore: (at: number) => `Begonnen am ${formatTime(at, DAY_IN_YEAR)}`,
			startedOn: (started: string, machine: string) => `${started}, auf ${machine}`,
			on: (machine: string) => `Auf ${machine}`,
		},
	},
	"overprint",
);
