// The horizon: one curved edge of light behind the whole window, in the shown project's colours. It is dim at rest,
// and brightens with a glint crossing it while the shown session's agent works. It lies under the page (`sky.css`),
// so the rail, the conversation and the composer stand on one sky; a side pane's sheet covers it. The dock and the
// start composer say where it peaks: over the middle of the composer, wherever the panes put it.

import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { type Target, useLocate, useWorkspace } from "@earendil-works/pi-roam/v1/web";
import type { StartComposerProps } from "@earendil-works/pi-roam/v1/web/coding";
import { useRoute } from "@earendil-works/pi-roam/v1/web/kit";
import { markOf } from "@earendil-works/pi-roam/v1/web/sessions";
import type { TranscriptDockProps } from "@earendil-works/pi-roam/v1/web/transcript";
import { type ReactNode, type RefObject, useLayoutEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import type { WithBuiltIn } from "../../theme.ts";

/** The theme's hold: the horizon, lit while the session shown works. */
export function Horizon() {
	const session = useShownSession();
	return session === undefined ? <Sky lit={false} /> : <SessionSky session={session.workspace} />;
}

/** The horizon over a session shown, following its row facts. */
function SessionSky({ session }: { readonly session: Extract<Target, { kind: "workspace" }>["workspace"] }) {
	const hold = useWorkspace(session, ACTIVITY);
	const activity = hold.kind === "ready" ? hold.held.data.activity : undefined;
	return <Sky lit={activity !== undefined && markOf({ ...activity, marks: NO_MARKS }) === "working"} />;
}

/** What the horizon reads of a session: its row facts. */
const ACTIVITY = ["activity"] as const;

/** The horizon tells working from not; the reader's marks change nothing. */
const NO_MARKS = {};

/** The horizon's three layers: the glow over the edge, the ground below it, the thin line on it. */
function Sky({ lit }: { readonly lit: boolean }) {
	return createPortal(
		<div aria-hidden data-airglow-sky={lit ? "lit" : "dim"}>
			<div data-airglow-layer="halo" />
			<div data-airglow-layer="ground" />
			<div data-airglow-layer="line" />
		</div>,
		document.body,
	);
}

/** The session the page shows, with its name and its place's; `undefined` where none shows and while unknown. */
export function useShownSession() {
	const route = useRoute();
	const workspace = route.kind === "target" ? route.path.at(-1) : undefined;
	const target = useMemo<Target | undefined>(
		() => (workspace === undefined ? undefined : { kind: "workspace", workspace }),
		[workspace],
	);
	const located = useLocate(target);
	if (workspace === undefined || located.kind !== "ready" || located.placement !== "workspace") return undefined;
	if (located.row.kind !== SessionWorkspace.name) return undefined;
	// The path ends at the session itself and starts at Pi, which is no place to name.
	const place = located.path.length > 2 ? located.path.at(-2)?.name : undefined;
	return { workspace, name: located.row.name, place };
}

/** The dock of a conversation: the horizon peaks over it. */
export function SkyDock({ BuiltIn, ...props }: WithBuiltIn<TranscriptDockProps>) {
	return (
		<Peak foot>
			<BuiltIn {...props} />
		</Peak>
	);
}

/** The start composer: the horizon peaks below it, at the window's foot. */
export function SkyStart({ BuiltIn, ...props }: WithBuiltIn<StartComposerProps>) {
	return (
		<Peak foot={false}>
			<BuiltIn {...props} />
		</Peak>
	);
}

/** `children` in a box as wide as their place, whose middle (and with `foot`, whose lower edge) places the horizon. */
function Peak({ foot, children }: { readonly foot: boolean; readonly children: ReactNode }) {
	const box = useRef<HTMLDivElement>(null);
	usePeak(box, foot);
	return (
		<div data-airglow-peak="" ref={box}>
			{children}
		</div>
	);
}

/** Keeps the horizon's place on the root (`--airglow-x`, `--airglow-foot`) while `box` is mounted and shown. */
function usePeak(box: RefObject<HTMLElement | null>, foot: boolean): void {
	useLayoutEffect(() => {
		const element = box.current;
		if (element === null) return;
		// A subagent's conversation in a side pane has a dock too: the horizon is the main conversation's.
		const pane = element.closest<HTMLElement>("[data-pane-body]")?.getAttribute("data-pane") ?? undefined;
		if (pane !== undefined && pane !== "transcript") return;
		const root = document.documentElement;
		const place = () => {
			const { left, width, bottom } = element.getBoundingClientRect();
			if (width === 0) return;
			root.style.setProperty("--airglow-x", `${Math.round(left + width / 2)}px`);
			root.style.setProperty("--airglow-foot", `${foot ? Math.max(0, Math.round(innerHeight - bottom)) : 0}px`);
		};
		place();
		const resized = new ResizeObserver(place);
		resized.observe(element);
		// A pane stacked below moves the dock without resizing it: its parent resizes then.
		if (element.parentElement !== null) resized.observe(element.parentElement);
		return () => {
			resized.disconnect();
			root.style.removeProperty("--airglow-x");
			root.style.removeProperty("--airglow-foot");
		};
	}, [box, foot]);
}
