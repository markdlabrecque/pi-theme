// The three real themes one after the other on one page: each puts its own parts on the page and takes them away again,
// and Pi's own look afterwards is what it was before, down to every element's computed style. Full pages, since what is
// proved is that nothing of a theme is left anywhere on the page.
import assert from "node:assert/strict";
import { after, before, it } from "node:test";
import type { WorkspaceId } from "@earendil-works/pi-roam/v1";
import { DESKTOP, PHONE, targetPath } from "@earendil-works/pi-roam/v1/testing";
import { type PreviewWorld, previewWorld } from "../preview/world.ts";
import type { StyleValue } from "../style.ts";

let world: PreviewWorld;
before(async () => {
	world = await previewWorld({});
});
after(() => world?.close());

/** What each theme puts on the page, by a selector of its own. */
const MARKS: Readonly<Record<Exclude<StyleValue, "default">, string>> = {
	airglow: "[data-airglow-sky]",
	overprint: "[data-op-transcript]",
	"night-shift": "[data-ns-row]",
};

for (const [size, viewport] of [
	["a desktop", DESKTOP],
	["a phone", PHONE],
] as const)
	for (const scheme of ["dark", "light"] as const)
		it(`leaves nothing of a theme on ${size} in ${scheme}`, async () => {
			const { browser } = world.page;
			await world.pick("default");
			await browser.size(viewport);
			await browser.colorScheme(scheme);
			// A session at rest in a project where nothing runs: nothing moves by itself.
			const session = world.sessions.unread as string as WorkspaceId;
			const { nix } = world.projects;
			await world.page.open(targetPath([world.pi, nix, session], { kind: "workspace", workspace: session }));
			await browser.wait(`${STYLE} === null && document.querySelector("[data-transcript-answer-foot]") !== null`);
			// The context's meter comes last, once the conversation's figures are in.
			await browser.wait(`document.querySelector('[role="meter"]') !== null`);
			await browser.evaluate(STILL);
			const plain = await browser.evaluate<Look>(LOOK);
			assert.ok(plain.elements.length > 100);
			for (const style of ["airglow", "overprint", "night-shift", "airglow"] as const) {
				await world.pick(style);
				await browser.wait(`${STYLE} === "${style}"`);
				for (const [theme, mark] of Object.entries(MARKS))
					if (theme === style) {
						if (theme !== "night-shift" || size === "a desktop")
							await browser.wait(`document.querySelector('${mark}') !== null`);
					} else await browser.wait(`document.querySelector('${mark}') === null`);
				await browser.evaluate(STILL);
				const look = await browser.evaluate<Look>(LOOK);
				assert.notDeepEqual(look.canvas, plain.canvas, `${style}'s canvas`);
			}
			await world.pick("default");
			await browser.wait(`${STYLE} === null`);
			for (const mark of Object.values(MARKS)) await browser.wait(`document.querySelector('${mark}') === null`);
			await browser.evaluate(STILL);
			const back = await browser.evaluate<Look>(LOOK);
			assert.deepEqual({ ...back, elements: [] }, { ...plain, elements: [] });
			assert.equal(back.elements.length, plain.elements.length, "as many elements");
			const changed = back.elements.flatMap((element, index) => {
				const was = new Set(plain.elements[index]!.split(";"));
				const now = element.split(";").filter((property) => !was.has(property));
				return now.length === 0 ? [] : [`${element.split(" ", 1)[0]}: ${now.join("; ")}`];
			});
			assert.deepEqual(changed, []);
			assert.deepEqual(browser.errors, []);
		});

/** The style on `<html>`. */
const STYLE = `document.documentElement.getAttribute("data-theme-style")`;

/** What a page looks like: `<html>`'s and `<body>`'s own marks, the sheets, and every element with its computed style. */
type Look = {
	readonly canvas: string;
	readonly root: readonly string[];
	readonly sheets: number;
	readonly bar: string;
	readonly elements: readonly string[];
};

const LOOK = `(() => {
	const root = document.documentElement;
	const elements = [...document.body.querySelectorAll("*")].filter((e) => e.closest("[data-elanor-announcer]") === null);
	return {
		canvas: getComputedStyle(document.body).backgroundColor,
		root: [...root.attributes, ...document.body.attributes].filter(({ value }) => value !== "").map(({ name, value }) => name + "=" + value).sort(),
		sheets: document.adoptedStyleSheets.length,
		bar: document.querySelector('meta[name="theme-color"]').outerHTML,
		elements: elements.map((e) => {
			const style = getComputedStyle(e);
			const own = [...style].filter((name) => !name.startsWith("--")).map((name) => name + ":" + style.getPropertyValue(name));
			return e.tagName + " " + own.join(";").replace(/base-ui-[^";)]*|_r_[^";)]*/g, "");
		}),
	};
})()`;

/** Once nothing on the page is in motion and its elements stay as many for a moment. */
const STILL = `new Promise((still) => {
	let count = -1;
	const look = () => {
		const now = document.querySelectorAll("*").length;
		const moving = document.getAnimations().some((a) => a.playState === "running" && a.effect.getComputedTiming().iterations !== Infinity);
		if (now === count && !moving) still(true);
		else { count = now; setTimeout(look, 250); }
	};
	look();
})`;
