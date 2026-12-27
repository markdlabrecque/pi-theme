// The project colours as data: there are twelve, and each stands out as an icon where Pi draws one. No Pi runs.
import assert from "node:assert/strict";
import { it } from "node:test";
import { COLOR_NAMES, choiceOf, PROJECT_COLORS } from "../colors.ts";

/** The sidebar's ground and its selected row under Pi's own look, per scheme. */
const GROUNDS = { light: ["#fcfcfc", "#dadada"], dark: ["#1b1b1b", "#3a3a3a"] } as const;

it("offers twelve colours that all reach 3:1 on the sidebar, the shown row included", () => {
	assert.equal(COLOR_NAMES.length, 12);
	const weak = COLOR_NAMES.flatMap((name) =>
		(["light", "dark"] as const).flatMap((scheme) =>
			GROUNDS[scheme]
				.map((ground) => ({ name, scheme, ground, ratio: contrast(PROJECT_COLORS[name][scheme], ground) }))
				.filter(({ ratio }) => ratio < 3),
		),
	);
	assert.deepEqual(weak, []);
});

it("reads a stored name it doesn't know as the default", () => {
	assert.equal(choiceOf("teal"), "teal");
	for (const name of ["default", "", "chartreuse", "toString"]) assert.equal(choiceOf(name), "default");
});

/** WCAG's contrast of two hex colours. */
function contrast(a: string, b: string): number {
	const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y) as [number, number];
	return (high + 0.05) / (low + 0.05);
}

function luminance(hex: string): number {
	const [r, g, b] = [1, 3, 5].map((at) => {
		const value = Number.parseInt(hex.slice(at, at + 2), 16) / 255;
		return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
	}) as [number, number, number];
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
