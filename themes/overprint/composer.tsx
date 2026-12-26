// The composer as one card: its footer (the model, the figures) inside the field's frame, as the mockup has it. The parts
// stay Pi's and where they are in the document; composer.css lifts the footer into the frame by what is measured here.
// It stands on the row of buttons between Attach and Send where it fits there, whatever buttons plugins add, else on a
// row of its own below them.

import { Composer } from "@earendil-works/pi-roam/v1/web/transcript";
import { useLayoutEffect, useRef } from "react";
import { type ThemedComponent, themed } from "../../theme.ts";

/** The composer, measured (see the file's head). */
export const composer: ThemedComponent = themed(Composer, ({ BuiltIn, ...props }) => {
	const host = useRef<HTMLDivElement>(null);
	useLayoutEffect(() => (host.current === null ? undefined : followFooter(host.current)), []);
	return (
		<div data-op-composer="" ref={host}>
			<BuiltIn {...props} />
		</div>
	);
});

/** Keeps the room its footer has on the composer's panel inside `host`, for composer.css; returns what ends it. */
function followFooter(host: HTMLElement): () => void {
	const measure = () => {
		const panel = host.querySelector<HTMLElement>("[data-composer]");
		const field = panel?.querySelector<HTMLElement>("[data-composer-field]");
		if (panel == null || field == null) return;
		const footer = panel.querySelector<HTMLElement>("[data-composer-footer]");
		const height = footer?.offsetHeight ?? 0;
		if (footer === null || height === 0) {
			panel.removeAttribute("data-op-footer");
			return;
		}
		const free = freeSpan(field);
		// Past a picker's hidden form field, a pixel wide.
		const parts = [...footer.children].filter((part) => part instanceof HTMLElement && part.offsetWidth > 1);
		const wanted = parts.reduce((sum, part) => sum + part.scrollWidth, 0);
		const fits = free !== undefined && wanted + ROOM <= free.right - free.left;
		panel.setAttribute("data-op-footer", fits ? "inline" : "row");
		panel.style.setProperty("--op-foot", `${height}px`);
		if (fits) {
			const box = field.getBoundingClientRect();
			panel.style.setProperty("--op-foot-left", `${Math.round(free.left - box.left)}px`);
			panel.style.setProperty("--op-foot-right", `${Math.round(box.right - free.right)}px`);
		}
	};
	const sizes = new ResizeObserver(measure);
	const watch = () => {
		sizes.disconnect();
		const panel = host.querySelector("[data-composer]");
		const controls = controlsOf(host);
		const footer = panel?.querySelector("[data-composer-footer]");
		if (panel) sizes.observe(panel);
		for (const part of [...(controls?.querySelectorAll("button") ?? []), ...(footer?.children ?? [])])
			sizes.observe(part);
		if (footer) sizes.observe(footer);
		measure();
	};
	const changes = new MutationObserver((records) => {
		// Typing changes the prompt alone, which moves nothing here.
		if (records.some(({ target }) => !(target as Element).closest?.("[data-message]"))) watch();
	});
	changes.observe(host, { childList: true, subtree: true });
	watch();
	return () => {
		changes.disconnect();
		sizes.disconnect();
	};
}

/** The room kept free between the footer's parts and around them, in pixels. */
const ROOM = 24;

/** The row of buttons in the composer's frame. */
function controlsOf(host: Element): HTMLElement | null {
	return (
		host.querySelector<HTMLElement>(":is([data-composer-attach], [data-composer-send], [data-composer-stop])")
			?.parentElement ?? null
	);
}

/** The widest span of the row of buttons that no button stands on, in the window's pixels. */
function freeSpan(field: HTMLElement): { readonly left: number; readonly right: number } | undefined {
	const controls = controlsOf(field);
	if (controls === null) return undefined;
	const row = controls.getBoundingClientRect();
	const boxes = [...controls.querySelectorAll("button")]
		.map((button) => button.getBoundingClientRect())
		.filter(({ width }) => width > 0)
		.sort((a, b) => a.left - b.left);
	let widest = { left: row.left, right: row.left };
	let from = row.left;
	for (const box of [...boxes, new DOMRect(row.right, row.top, 0, 0)]) {
		if (box.left - from > widest.right - widest.left) widest = { left: from, right: box.left };
		from = Math.max(from, box.right);
	}
	return widest;
}
