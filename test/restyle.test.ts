// No rule on the page makes the browser look at every element again at each change, a typed letter's included. Two
// shapes do in Chromium: `:has()` on an element above one that anything could be (`x:has(y) > *`), and `::selection`
// for every element. One such rule is enough, whichever theme is on. A full page, since four of them were Pi's own
// (`pi-rules.ts`) and only a served page has those.
import assert from "node:assert/strict";
import { after, before, it } from "node:test";
import { type PreviewWorld, previewWorld } from "../preview/world.ts";

let world: PreviewWorld;
before(async () => {
	world = await previewWorld({ empty: true });
});
after(() => world?.close());

it("has no rule that restyles the whole page at each change", async () => {
	const { browser } = world.page;
	await world.page.open(`/w/${world.pi}/${world.projects.nix}`);
	await browser.wait(`document.querySelector("[data-coding-empty-note]") !== null`);
	const selectors = await browser.evaluate<readonly Selector[]>(SELECTORS);
	assert.ok(selectors.length > 1000);
	assert.deepEqual(selectors.filter(slow), []);
});

/** A rule's selector and, for a nested rule, those it is nested in. */
type Selector = { readonly text: string; readonly outer: string };

/** Every rule's selector on the page. */
const SELECTORS = `(() => {
	const found = [];
	const walk = (rules, outer) => {
		for (const rule of rules) {
			if (rule.selectorText !== undefined) found.push({ text: rule.selectorText, outer });
			if (rule.cssRules !== undefined) walk(rule.cssRules, rule.selectorText === undefined ? outer : outer + " " + rule.selectorText);
		}
	};
	for (const sheet of document.styleSheets) walk(sheet.cssRules, "");
	return found;
})()`;

function slow({ text, outer }: Selector): boolean {
	return reduced(text)
		.split(",")
		.some((one) => {
			const parts = one.trim().split(/\s*[>+~]\s*|\s+/);
			const last = parts.pop() as string;
			if (parts.length === 0 || named(last)) return false;
			if (last.startsWith("::selection")) return parts.every((part) => part === "&" || part.startsWith(":root"));
			return parts.some((part) => part.includes(HAS) || (part.includes("&") && outer.includes(":has(")));
		});
}

/** Stands for a `:has()` in a reduced selector. */
const HAS = "!";

/** `selector` without what is inside its brackets: `:has()` is `HAS`, a list of names (`:is()`) one name. */
function reduced(selector: string): string {
	let text = selector.replace(/\[[^\]]*\]/g, "[]");
	for (let before = ""; before !== text; ) {
		before = text;
		text = text.replace(/:([\w-]+)\(([^()]*)\)/g, (_all, name: string, inside: string) => {
			// Only a move of the focus changes one that asks for the focus.
			if (name === "has") return inside.includes(":focus") ? "" : HAS;
			const has = inside.includes(HAS) ? HAS : "";
			return name === "is" || name === "where" ? `[]${has}` : has;
		});
	}
	return text;
}

/** Whether the element `part` styles has a name in it: a tag, a class, an id, an attribute, or `&`. */
function named(part: string): boolean {
	return /[.#[&]/.test(part) || /^[a-z]/i.test(part);
}
