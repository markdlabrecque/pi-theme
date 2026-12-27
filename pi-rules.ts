// Four of Pi's own CSS rules make Chromium restyle the whole page at each change, a typed letter's included: they have
// `:has()` on an element above one that anything could be. Each is given a selector for the same elements that asks
// `:has()` of the styled element itself. The rules keep all they set. A rule Pi changes no longer matches here and stays
// as Pi has it; `test/restyle.test.ts` then says so.

/** Pi's selector, as the browser writes it, and the one it gets. Class names end in a hash that changes with a release. */
const SELECTORS: readonly (readonly [RegExp, string])[] = [
	// A dropdown's trigger, beside its Clear.
	[/^(\S+-control-module_control\S*):has\(> (\S+)\) > :not\(\2\)$/, "$1 > :not($2):has(~ $2)"],
	// The entry a link leads to, unless a part of it shows that on its own edge.
	[
		/^(\S+\[data-reveal-entry\]):not\(:has\((\[data-reveal-border\])\)\) > \*$/,
		"$1 > :not($2, :has($2), :has(~ $2, ~ * $2))",
	],
	// An inbox entry's icon, over its workspace.
	[/^(\S+_inbox_source):has\((\S+_inbox_path)\) > :first-child$/, "$1 > :first-child:has(~ $2)"],
	// A chip in the composer: what is inside it takes its selection's colour from it.
	[/^(\S+ \[data-chip-id\]:not\(:has\(\[data-mention\]\)\)) ::selection, \1::selection$/, "$1::selection"],
];

/** Changes the rules in every stylesheet of the page, and in each that loads later (a plugin's, as it is applied). */
export function followPiRules(): () => void {
	for (const sheet of document.styleSheets) change(sheet);
	// A stylesheet's `load` does not bubble: it is heard on its way down.
	const loaded = ({ target }: Event) => {
		if (target instanceof HTMLLinkElement && target.sheet !== null) change(target.sheet);
	};
	document.addEventListener("load", loaded, true);
	return () => document.removeEventListener("load", loaded, true);
}

function change(sheet: CSSStyleSheet): void {
	// Another origin's rules can't be read: a browser extension's sheet.
	if (sheet.href === null || new URL(sheet.href).origin === location.origin) changeRules(sheet.cssRules);
}

function changeRules(rules: CSSRuleList): void {
	for (const rule of rules) {
		if (rule instanceof CSSStyleRule) {
			const found = SELECTORS.find(([slow]) => slow.test(rule.selectorText));
			if (found !== undefined) rule.selectorText = rule.selectorText.replace(...found);
		} else if (rule instanceof CSSGroupingRule) changeRules(rule.cssRules);
	}
}
