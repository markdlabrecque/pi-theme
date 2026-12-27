// The server's part: the preference, the head script that draws the theme from the first frame, and the projects'
// colours.

import { defineFacet, str } from "@earendil-works/pi-roam/v1";
import { PageHeadScripts, thingServer } from "@earendil-works/pi-roam/v1/server";
import { Preferences } from "@earendil-works/pi-roam/v1/server/preferences";
import { ProjectColorKind } from "./color-kind.ts";
import { choiceOf } from "./colors.ts";
import { STYLE_HEAD_SCRIPT } from "./head.ts";
import { themePlugin } from "./plugin.ts";
import { ThemeStyle } from "./style.ts";

/**
 * Each thing's colour, by its name. Any text: the kind's schema checks what is written, so a colour added or dropped
 * later changes nothing stored, and a name the code no longer knows reads as the default.
 */
const Color = themePlugin.thingValue(ProjectColorKind, "project-color", {
	version: 1,
	schema: str(),
	empty: "default",
});

export default defineFacet((host, self) => {
	self.contribute(Preferences, [ThemeStyle]);
	self.contribute(PageHeadScripts, { source: STYLE_HEAD_SCRIPT, when: "always" });
	thingServer(host, ProjectColorKind, {
		values: [Color],
		implement: ({ thing, self: object }) => {
			const color = Color.at(object, thing);
			return {
				color: () => object.derive([color.value], ([name]) => choiceOf(name)),
				setColor: ({ color: next }, ctx) => color.update(() => next, ctx),
			};
		},
		making: async ({ thing, input }, ctx) => {
			if (input.color !== undefined) await Color.start(thing, input.color, ctx);
		},
	});
});
