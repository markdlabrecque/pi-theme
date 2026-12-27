// The "Project color" kind (`pi-theme.color`): one colour, set at a project and in effect there and in the projects below
// it, until a nearer one (`override`). People's alone: agents neither see nor change it. Read by the server and the page.

import { editor, method, obj, oneOf, opt, viewer } from "@earendil-works/pi-roam/v1";
import { COLOR_NAMES } from "./colors.ts";
import { messages } from "./messages.ts";
import { themePlugin } from "./plugin.ts";

/** A choice on the wire (`ColorChoice`). */
const Choice = oneOf("default", ...COLOR_NAMES);

/** A project's colour (see the file's head). */
export const ProjectColorKind = themePlugin.thing("color", {
	version: 1,
	make: { atLeast: editor, for: "people" },
	override: true,
	// A session has no colour of its own: it shows its project's.
	appliesOnlyBelow: true,
	state: { color: Choice },
	methods: { setColor: method(obj({ color: Choice })) },
	ticks: {
		read: { label: messages.message("tickRead"), for: "people", gives: ["color"], atLeast: viewer },
		edit: { label: messages.message("tickEdit"), for: "people", gives: ["read", "setColor"], atLeast: editor },
	},
	input: obj({ color: opt(Choice) }),
});
