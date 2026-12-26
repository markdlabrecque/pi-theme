// The theme in effect, on whole pages: a pick reaches an open page and the next load's first frame, its components
// stand in for Pi's over what Pi draws, and Pi's own look leaves the page as it is without the plugin. Full pages,
// since the head script, the plugins' styles and the frame around every part are what is proved. The theme under test
// is the file's own, written over Airglow's, so no change of a real theme breaks it.
import assert from "node:assert/strict";
import { after, before, it } from "node:test";
import { targetPath } from "@earendil-works/pi-roam/v1/testing";
import { type PreviewWorld, previewWorld } from "../preview/world.ts";

/** Wraps a token that gives no built-in, one that does, and adds a rail section and a hold. */
const PROBE = `
import { CodingRailSections, RailRowView } from "@earendil-works/pi-roam/v1/web/coding";
import { TitleBarView } from "@earendil-works/pi-roam/v1/web/chrome";
import { useEffect } from "react";
import { rowTone } from "../../project.ts";
import { adds, type ThemeModule, themed } from "../../theme.ts";
import { airglow } from "./about.ts";

export const airglowTheme: ThemeModule = {
	about: airglow,
	tones: 1000,
	components: [
		themed(RailRowView, ({ BuiltIn, ...props }) => (
			<div data-probe-row={rowTone(props.row, 1000)}><BuiltIn {...props} /></div>
		)),
		themed(TitleBarView, ({ BuiltIn, ...props }) => (
			<div data-probe-bar="" style={{ display: "contents" }}><BuiltIn {...props} BuiltIn={BuiltIn} /></div>
		)),
	],
	entries: [adds(CodingRailSections, [{ slot: "body", part: "pi-theme.probe", order: 5, component: () => <p data-probe-section="">Probe</p> }])],
	Hold: () => {
		useEffect(() => {
			document.documentElement.dataset.probeHold = "";
			return () => { delete document.documentElement.dataset.probeHold; };
		}, []);
		return null;
	},
};
`;

let world: PreviewWorld;
before(async () => {
	world = await previewWorld({ empty: true, files: { "themes/airglow/index.tsx": PROBE } });
});
after(() => world?.close());

it("changes the open page at a pick, both ways, and draws Pi's own parts inside the theme's", async () => {
	const { browser } = world.page;
	await openProject();
	await browser.wait(`document.querySelector("[data-coding-empty-note]") !== null`);
	const plain = await browser.evaluate<string>(RAIL);
	await world.pick("airglow");
	await browser.wait(`document.querySelectorAll("[data-probe-row] [data-coding-row]").length === 3`);
	await browser.wait(`document.querySelector("[data-probe-section]") !== null`);
	await browser.wait(`"probeHold" in document.documentElement.dataset`);
	assert.equal(await browser.evaluate(STYLE), "airglow");
	assert.equal(await browser.evaluate(BAR), "#0c1523");
	// The shown project's look is its row's.
	assert.equal(
		await browser.evaluate("document.documentElement.dataset.themeTone"),
		await browser.evaluate(
			`document.querySelector('[data-coding-row="${world.projects.tidewatch}"]').closest("[data-probe-row]").dataset.probeRow`,
		),
	);
	await world.pick("default");
	await browser.wait(`document.querySelector("[data-probe-row], [data-probe-section], [data-probe-bar]") === null`);
	await browser.wait(`document.querySelector("[data-coding-empty-note]") !== null`);
	await browser.wait(`!("probeHold" in document.documentElement.dataset)`);
	assert.equal(await browser.evaluate(STYLE), null);
	assert.equal(await browser.evaluate("document.documentElement.dataset.themeTone ?? null"), null);
	assert.ok((await browser.evaluate(RAIL)) === plain, "the rail as it was");
	assert.deepEqual(browser.errors, []);
});

it("draws the theme from a load's first frame, before any plugin runs", async () => {
	const { browser } = world.page;
	await world.pick("airglow");
	await openProject();
	await browser.wait(`document.querySelector("[data-probe-row]") !== null`);
	// Every row ever added to the page from now on, and whether one stood outside the theme's.
	await browser.call("Page.addScriptToEvaluateOnNewDocument", {
		source: `
			window.firstStyle = undefined;
			window.bareRows = 0;
			new MutationObserver(() => {
				if (document.body !== null) window.firstStyle ??= document.documentElement.getAttribute("data-theme-style") ?? "none";
				for (const row of document.querySelectorAll("[data-coding-row]"))
					if (row.closest("[data-probe-row]") === null) window.bareRows++;
			}).observe(document, { childList: true, subtree: true });
		`,
	});
	await browser.reload();
	await browser.wait(`document.querySelector("[data-probe-row] [data-coding-row]") !== null`);
	assert.equal(await browser.evaluate("window.firstStyle"), "airglow");
	assert.equal(await browser.evaluate("window.bareRows"), 0);
	assert.deepEqual(browser.errors, []);
});

it("offers Pi's own look and every theme in the person's settings, and saves a pick", async () => {
	const { browser } = world.page;
	await world.pick("default");
	await world.page.open("/?modal=pi.chrome.me/preferences");
	await browser.wait(`${CHOSEN} === "default"`);
	assert.deepEqual(
		await browser.evaluate(
			`[...document.querySelectorAll("[data-style-option]")].map((option) => option.textContent)`,
		),
		["Pi default", "Airglow", "Overprint", "Night Shift"],
	);
	// The chrome's own Theme row stands in the same group.
	assert.equal(
		await browser.evaluate(
			`document.querySelector("[data-style-option]").closest("[data-preference-group]").querySelectorAll('[data-preference-choice="pi.chrome.theme"]').length`,
		),
		1,
	);
	await browser.click('[data-style-option="overprint"]');
	await browser.wait(`${STYLE} === "overprint"`);
	assert.equal(await browser.evaluate(CHOSEN), "overprint");
	await browser.reload();
	await browser.wait(`${CHOSEN} === "overprint"`);
	assert.deepEqual(browser.errors, []);
});

/** The style chosen in the settings row. */
const CHOSEN = `document.querySelector("[data-style-option] input:checked")?.value`;

/** The style on `<html>`. */
const STYLE = `document.documentElement.getAttribute("data-theme-style")`;

/** The browser's bar colour: the first tag's. */
const BAR = `document.querySelector('meta[name="theme-color"]').content`;

/** The rail's markup, without the ids Base UI counts up. */
const RAIL = `document.querySelector("[data-coding-row]").closest("nav").outerHTML.replace(/base-ui-[^"]*/g, "")`;

/** Opens the first project in the coding app and waits for the rail. */
async function openProject(): Promise<void> {
	const { tidewatch } = world.projects;
	await world.page.open(
		`${targetPath([world.pi, tidewatch], { kind: "workspace", workspace: tidewatch })}?app=pi.coding.app`,
	);
	await world.page.browser.wait(`document.querySelectorAll("[data-coding-row]").length === 3`);
}
