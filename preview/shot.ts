// Screenshots of a theme in a Pi of its own (`world.ts`): `npm run shot -- --style airglow`. CONTRACT.md says how.

import { mkdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import type { SessionId, ThingId, WorkspaceId } from "@earendil-works/pi-roam/v1";
import { CodingApp } from "@earendil-works/pi-roam/v1/coding";
import { DESKTOP, PHONE, targetPath } from "@earendil-works/pi-roam/v1/testing";
import { choiceOf } from "../colors.ts";
import type { StyleValue } from "../style.ts";
import { THEME_ABOUTS } from "../themes/about.ts";
import { openColors, type PreviewWorld, previewWorld } from "./world.ts";

/** The "+" menu's Changes: a menu's item on a desktop, a sheet's row on a phone. */
const CHANGES = `[...document.querySelectorAll('[role="menuitem"], [data-coding-add-item]')].find((item) => item.textContent.trim() === "Changes")`;

const { values } = parseArgs({
	options: {
		style: { type: "string", default: "default" },
		scheme: { type: "string", default: "dark,light" },
		size: { type: "string", default: "desktop,phone" },
		screen: { type: "string", default: "main,pane,done,running,start,home,settings" },
		color: { type: "string", default: "" },
		out: { type: "string" },
		eval: { type: "string", multiple: true, default: [] },
		serve: { type: "boolean", default: false },
	},
});
const style = values.style as StyleValue;
const out = resolve(values.out ?? join("shots", style));
await mkdir(out, { recursive: true });

// The other themes left bare, so one being worked on beside yours can't break this one's page.
const others = THEME_ABOUTS.filter(({ id }) => id !== style).map(({ id }) => {
	const name = id.replace(/-(.)/g, (_, letter: string) => letter.toUpperCase());
	const text = `import { ${name} } from "./about.ts";\nexport const ${name}Theme = { about: ${name} };\n`;
	return [`themes/${id}/index.tsx`, text] as const;
});
const world = await previewWorld({ files: Object.fromEntries(others) });
try {
	await world.pick(style);
	const { browser } = world.page;
	// `--color teal,orange`: the projects' own colours, in the order they were made.
	const names = values.color.split(",").filter((name) => name !== "");
	const colors = new Map<WorkspaceId, ThingId>();
	for (const [index, project] of Object.values(world.projects).entries())
		if (names[index] !== undefined) colors.set(project, await world.color(project, choiceOf(names[index])));
	for (const size of values.size.split(",")) {
		await browser.size(size === "phone" ? PHONE : { ...DESKTOP, width: 1440 });
		for (const scheme of values.scheme.split(",")) {
			await browser.colorScheme(scheme === "light" ? "light" : "dark");
			for (const screen of values.screen.split(",")) {
				await show(world, screen, colors.get(world.projects.tidewatch));
				for (const expression of values.eval)
					console.log(JSON.stringify(await browser.evaluate(expression), null, 2));
				const file = join(out, `${screen}-${size}-${scheme}.png`);
				await browser.screenshot(file);
				console.log(file);
			}
		}
	}
	const errors = browser.errors;
	if (errors.length > 0) console.log("page errors:", errors);
	if (values.serve) {
		// A sign-in for another browser: the token this one holds, for its `localStorage`.
		const stored = await browser.evaluate<string>("JSON.stringify(Object.entries(localStorage))");
		console.log(`${world.page.origin}\nlocalStorage: ${stored}\nCtrl+C ends it.`);
		await new Promise<void>((done) => process.once("SIGINT", () => done()));
	}
} finally {
	await world.close();
}

/** Opens `screen` and waits until it shows and its fonts are in. */
async function show({ page, pi, projects, sessions }: PreviewWorld, screen: string, color?: ThingId): Promise<void> {
	const { tidewatch, notes, nix } = projects;
	// A session's workspace has its id.
	const session = (project: WorkspaceId, id: SessionId) => place([pi, project, id as string as WorkspaceId]);
	const [path, shown] = ((): readonly [string, string] => {
		switch (screen) {
			case "main":
				return [session(tidewatch, sessions.main), "[data-composer]"];
			// The Changes view open beside the long session (on a phone, over it).
			case "pane":
				return [session(tidewatch, sessions.main), "[data-composer]"];
			case "done":
				return [session(tidewatch, sessions.done), "[data-composer]"];
			case "running":
				return [session(notes, sessions.running), "[data-composer]"];
			case "unread":
				return [session(nix, sessions.unread), "[data-composer]"];
			case "project":
				return [place([pi, tidewatch]), "main, [data-composer]"];
			case "start":
				return [`${place([pi])}?app=${CodingApp}`, "[data-composer]"];
			// The sheet a project's menu opens, and the Settings of its "Project color" (with `--color`).
			case "color":
				return [place([pi, tidewatch]), "main, [data-composer]"];
			case "color-settings":
				if (color === undefined) throw new Error("color-settings needs --color");
				return [
					`${targetPath([pi, tidewatch], { kind: "thing", workspace: tidewatch, thing: color })}/settings`,
					"[data-project-colors]",
				];
			case "home":
				return ["/", "main"];
			case "settings":
				return ["/?modal=pi.chrome.me/preferences", "[data-style-option]"];
			default:
				throw new Error(`no screen ${screen}`);
		}
	})();
	// Each picture starts afresh: what the one before left open is forgotten, the sign-in and the style are not.
	await page.browser.evaluate(`(() => {
		for (const kept of [localStorage, sessionStorage])
			for (const key of Object.keys(kept)) if (key.startsWith("pi.page-slot:")) kept.removeItem(key);
	})()`);
	await page.open(path);
	await page.browser.wait(`document.querySelector(${JSON.stringify(shown)}) !== null`);
	if (screen === "pane") {
		await page.browser.click("[data-coding-add]");
		await page.browser.wait(`${CHANGES} !== undefined`);
		await page.browser.evaluate(`${CHANGES}.click()`);
	}
	if (screen === "color") await openColors(page.browser, tidewatch);
	await page.browser.evaluate("document.fonts.ready.then(() => true)");
	// A picture for the eye: a moment for what fades or slides in.
	await new Promise((resolve) => setTimeout(resolve, 1200));
}

/** The address of the workspace at `path`. */
function place(path: readonly WorkspaceId[]): string {
	return targetPath(path, { kind: "workspace", workspace: path.at(-1)! });
}
