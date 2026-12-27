// A project's colour on whole pages, from the project's menu to its icon and the themes: that journey crosses the menu,
// the sheet, the kind, the sidebar and `<html>`, and no smaller test has them together. Which project a colour from above
// reaches is proved here too, as only the sidebar shows it.
import assert from "node:assert/strict";
import { after, before, it } from "node:test";
import type { WorkspaceId } from "@earendil-works/pi-roam/v1";
import { DESKTOP, PHONE, targetPath } from "@earendil-works/pi-roam/v1/testing";
import { type ColorChoice, PROJECT_COLORS } from "../colors.ts";
import { openColors, type PreviewWorld, previewWorld } from "../preview/world.ts";

let world: PreviewWorld;
before(async () => {
	world = await previewWorld({ empty: true });
});
after(() => world?.close());

it("colours the icon from the project's menu, on it and the projects below, and Default takes all of it away", async () => {
	const { browser } = world.page;
	const { tidewatch, notes } = world.projects;
	const inner = await world.project("harbours", tidewatch);
	await open(tidewatch);
	await browser.wait(`${fold(inner)} !== null`);
	const plain = await browser.evaluate<string>(SIDEBAR);
	const [before, other] = [await iconOf(tidewatch), await iconOf(notes)];

	await openColors(browser, tidewatch);
	await choose("teal");
	await showsIcon(tidewatch, "teal");
	await showsIcon(inner, "teal");
	assert.equal(await iconOf(notes), other);

	// The project below takes one of its own: its first pick makes it, the next changes it.
	await close();
	await openColors(browser, inner);
	assert.equal(await browser.evaluate(CHOSEN), "teal");
	await choose("pink");
	await showsIcon(inner, "pink");
	await choose("default");
	await browser.wait(`${color(inner)} === "${before}"`);
	await showsIcon(tidewatch, "teal");

	await close();
	await openColors(browser, tidewatch);
	await choose("default");
	await browser.wait(`${color(tidewatch)} === "${before}"`);
	await close();
	assert.ok((await browser.evaluate(SIDEBAR)) === plain, "the sidebar as it was");
	assert.equal(
		await browser.evaluate(
			"document.adoptedStyleSheets.some((s) => s.cssRules[0]?.cssText.includes('data-coding-fold'))",
		),
		false,
	);
	assert.deepEqual(browser.errors, []);
});

it("shows the dots in a Project color's Settings, chosen with the keyboard, and fixed where they come from above", async () => {
	const { browser } = world.page;
	const { pi } = world;
	const outer = await world.project("outer", pi);
	const inner = await world.project("inner", outer);
	const thing = await world.color(outer, "cyan");
	await world.page.open(`${targetPath([pi, outer], { kind: "thing", workspace: outer, thing })}/settings`);
	await browser.wait(`${CHOSEN} === "cyan"`);
	assert.deepEqual(
		await browser.evaluate(`[...document.querySelectorAll("[data-project-color] input")].map((e) => e.ariaLabel)`),
		"Default Red Orange Amber Lime Green Teal Cyan Blue Indigo Purple Pink Brown".split(" "),
	);
	await browser.evaluate(`document.querySelector("[data-project-color] input:checked").focus()`);
	const key = { key: "ArrowRight", code: "ArrowRight", windowsVirtualKeyCode: 39 };
	for (const type of ["keyDown", "keyUp"]) await browser.call("Input.dispatchKeyEvent", { type, ...key });
	await browser.wait(`${CHOSEN} === "blue"`);
	await browser.reload();
	await browser.wait(`${CHOSEN} === "blue"`);

	await world.page.open(`${targetPath([pi, outer, inner], { kind: "thing", workspace: inner, thing })}/settings`);
	await browser.wait(`${CHOSEN} === "blue"`);
	await browser.click('[data-project-color="red"]');
	assert.equal(await browser.evaluate(CHOSEN), "blue");
	assert.equal(await browser.evaluate(`document.querySelector("[data-project-color] input:checked").value`), "blue");
	assert.deepEqual(browser.errors, []);
});

it("gives each theme the shown project's colour in place of its look, and leaves nothing of it", async () => {
	const { browser } = world.page;
	const { notes, nix } = world.projects;
	await world.color(nix, "orange");
	for (const [style, mark] of [
		["airglow", "[data-airglow-planet]"],
		["overprint", "[data-op-stamp]"],
		["night-shift", "[data-ns-row]"],
	] as const) {
		await world.pick(style);
		await open(nix);
		await browser.wait(`${ROOT}.dataset.themeColor === "orange" && ${ROOT}.dataset.themeTone === undefined`);
		await browser.wait(`document.querySelectorAll('${mark}[data-theme-color="orange"]').length === 1`);
		await open(notes);
		await browser.wait(`${ROOT}.dataset.themeColor === undefined && ${ROOT}.dataset.themeTone !== undefined`);
	}
	await open(nix);
	await browser.wait(`${ROOT}.dataset.themeColor === "orange"`);
	await world.pick("default");
	await browser.wait(`${ROOT}.dataset.themeStyle === undefined`);
	await showsIcon(nix, "orange");
	assert.equal(await browser.evaluate(`${ROOT}.dataset.themeColor ?? null`), null);
	assert.equal(await browser.evaluate(`${ROOT}.style.getPropertyValue("--project-light")`), "");
	assert.deepEqual(browser.errors, []);
});

it("opens the dots from a phone's menu, each large enough to press", async () => {
	const { browser } = world.page;
	const { notes } = world.projects;
	await browser.size(PHONE);
	try {
		await open(notes);
		await openColors(browser, notes);
		const small = await browser.evaluate<number>(
			`[...document.querySelectorAll("[data-project-color] input")].filter((e) => Math.min(e.offsetWidth, e.offsetHeight) < 44).length`,
		);
		assert.equal(small, 0);
		await choose("blue");
		assert.deepEqual(browser.errors, []);
	} finally {
		await browser.size(DESKTOP);
	}
});

const ROOT = "document.documentElement";

/** The dot chosen in the open sheet. */
const CHOSEN = `document.querySelector("[data-project-colors]")?.dataset.projectColors`;

/** The sidebar's markup, without the ids Base UI counts up. */
const SIDEBAR = `document.querySelector("[data-coding-rail]").outerHTML.replace(/base-ui-[^"]*|_r_[^"]*/g, "")`;

/** The project's fold in the sidebar, which holds its icon. */
const fold = (project: WorkspaceId) => `document.querySelector('[data-coding-fold="${project}"]')`;

/** The colour its icon is drawn in. */
const color = (project: WorkspaceId) => `getComputedStyle(${fold(project)}.querySelector("svg")).color`;

async function iconOf(project: WorkspaceId): Promise<string> {
	return world.page.browser.evaluate(color(project));
}

/** Waits until the project's icon is drawn in `name`, as a dark page has it. */
async function showsIcon(project: WorkspaceId, name: Exclude<ColorChoice, "default">): Promise<void> {
	const hex = PROJECT_COLORS[name].dark;
	const rgb = [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16)).join(", ");
	await world.page.browser.wait(`${color(project)} === "rgb(${rgb})"`);
}

/** Presses a dot and waits until it is the one chosen and saved. */
async function choose(name: ColorChoice): Promise<void> {
	await world.page.browser.click(`[data-project-color="${name}"]`);
	await world.page.browser.wait(`${CHOSEN} === "${name}"`);
}

/** Closes the sheet as Back does. */
async function close(): Promise<void> {
	await world.page.browser.evaluate("history.back()");
	await world.page.browser.wait(`${CHOSEN} === undefined`);
}

/** Opens a project in the coding app and waits for the sidebar. */
async function open(project: WorkspaceId): Promise<void> {
	await world.page.open(
		`${targetPath([world.pi, project], { kind: "workspace", workspace: project })}?app=pi.coding.app`,
	);
	await world.page.browser.wait(`document.querySelectorAll("[data-coding-row]").length >= 3 || innerWidth < 768`);
}
