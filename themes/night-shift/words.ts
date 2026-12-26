// Night Shift's own words.

import { plugin } from "@earendil-works/pi-roam/v1";

/** A maker of its own: a plugin's name has one catalog, and `pi-theme`'s is the switcher's. */
export const words = plugin("pi-theme-night-shift").messages({
	en: {
		done: "Done",
		failed: "Failed",
		needsYou: "Needs you",
		working: (count: number) => (count === 1 ? "1 agent working" : `${count} agents working`),
		quiet: "All quiet",
		thinking: "Thinking",
		atWork: "Working",
		compacting: "Compacting",
	},
	de: {
		done: "Fertig",
		failed: "Fehler",
		needsYou: "Wartet auf dich",
		working: (count: number) => (count === 1 ? "1 Agent arbeitet" : `${count} Agenten arbeiten`),
		quiet: "Alles ruhig",
		thinking: "Denkt nach",
		atWork: "Arbeitet",
		compacting: "Fasst zusammen",
	},
});
