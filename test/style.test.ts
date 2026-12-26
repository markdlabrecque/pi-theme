// What the page and the server agree on without either running: the head script, the messages, and a project's look.
import assert from "node:assert/strict";
import { it } from "node:test";
import { runInNewContext } from "node:vm";
import { ids } from "@earendil-works/pi-roam/v1/testing";
import { STYLE_HEAD_SCRIPT } from "../head.ts";
import { REMEMBERED_STYLE } from "../style.ts";
import { THEME_ABOUTS } from "../themes/about.ts";
import { toneOf } from "../tone.ts";

/** What the head script puts on `<html>` in a browser that kept `kept` (`undefined`: its storage refuses). */
function drawnFirst(kept: string | null | undefined): Record<string, string> {
	const drawn: Record<string, string> = {};
	runInNewContext(STYLE_HEAD_SCRIPT, {
		localStorage: {
			getItem: (key: string) => {
				if (kept === undefined) throw new Error("refused");
				return key === REMEMBERED_STYLE ? kept : null;
			},
		},
		document: {
			documentElement: { setAttribute: (name: string, value: string) => Object.assign(drawn, { [name]: value }) },
		},
	});
	return drawn;
}

it("names a kept theme on the document, and nothing else a browser may have kept", () => {
	for (const { id } of THEME_ABOUTS) assert.deepEqual(drawnFirst(id), { "data-theme-style": id });
	for (const kept of ["default", null, "nonsense", undefined]) assert.deepEqual(drawnFirst(kept), {});
});

it("gives a project one of the looks, always the same, and uses them all", () => {
	const projects = Array.from({ length: 60 }, (_, n) => ids.workspace(`01a2b4b3-c535-7284-9327-7f46ad673e${n}`));
	const tones = projects.map((project) => toneOf(project, 4));
	assert.deepEqual(new Set(tones), new Set([0, 1, 2, 3]));
	assert.deepEqual(
		projects.map((project) => toneOf(project, 4)),
		tones,
	);
});
