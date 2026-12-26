// A session's cover: its name as a headline over the two inks, at the start of its transcript, and the running head
// that names the session once the cover is out of view. Pi has no slot at a transcript's start, so the cover is drawn
// into the list's own top row (`data-row-key="edge"`, which says "Start of conversation"): it scrolls with the
// conversation and is there only while its start is. While earlier messages are left to load it isn't, as the headline
// belongs above the first one.

import { Pi, type SessionId } from "@earendil-works/pi-roam/v1";
import { useLocate, useMessages, useNames } from "@earendil-works/pi-roam/v1/web";
import { useMachines } from "@earendil-works/pi-roam/v1/web/environments";
import { useConversationLocation } from "@earendil-works/pi-roam/v1/web/sessions";
import { Transcript } from "@earendil-works/pi-roam/v1/web/transcript";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { type ThemedComponent, themed } from "../../theme.ts";
import { messages } from "./messages.ts";

/** On `<html>` while a cover's headline is in view: a phone's title bar then names the place alone (transcript.css). */
const COVER_SHOWN = "data-pi-theme-op-cover";

/** The transcript with its cover and running head. */
export const transcript: ThemedComponent = themed(Transcript, ({ BuiltIn, ...props }) => {
	const host = useRef<HTMLDivElement>(null);
	const { list, start } = useListParts(host);
	const [shown, setShown] = useState(false);
	return (
		<div data-op-transcript="" ref={host}>
			<BuiltIn {...props} />
			{start === null ? null : createPortal(<Cover onShown={setShown} session={props.session} />, start)}
			{list === null ? null : createPortal(<RunningHead hidden={shown} session={props.session} />, list)}
		</div>
	);
});

/** Where the cover and the running head go: the list, and its top row while that is the conversation's start. */
type ListParts = { readonly list: HTMLElement | null; readonly start: HTMLElement | null };

const NO_PARTS: ListParts = { list: null, start: null };

/**
 * The list's parts inside `host`, followed as the transcript loads, pages and trims its rows; none in a side view (a
 * subagent's conversation, which is not the session's own). Each look reads a few elements at the list's top, never
 * its rows, so an answer streaming in costs next to nothing.
 */
function useListParts(host: { readonly current: HTMLElement | null }): ListParts {
	const [parts, setParts] = useState(NO_PARTS);
	useLayoutEffect(() => {
		const element = host.current;
		if (element === null || element.closest("[data-coding-view]") !== null) return;
		const look = () => {
			const scroller = element.querySelector<HTMLElement>("[data-transcript-scroller]");
			const first = scroller?.firstElementChild?.firstElementChild;
			const edge = first?.querySelector(":scope > [data-transcript-edge]")?.getAttribute("data-transcript-edge");
			const start = edge === "start" ? (first as HTMLElement) : null;
			const list = scroller?.parentElement ?? null;
			setParts((now) => (now.list === list && now.start === start ? now : { list, start }));
		};
		look();
		const observer = new MutationObserver(look);
		observer.observe(element, {
			attributeFilter: ["data-transcript-edge"],
			attributes: true,
			childList: true,
			subtree: true,
		});
		return () => observer.disconnect();
	}, [host]);
	return parts;
}

/** The cover: the session's name, when it began and where it works, and the two discs. */
function Cover({ session, onShown }: { readonly session: SessionId; readonly onShown: (shown: boolean) => void }) {
	const { name } = useSessionName(session);
	const line = useStartLine(session);
	const title = useRef<HTMLHeadingElement>(null);
	useEffect(() => {
		const element = title.current;
		if (element === null) return;
		const root = document.documentElement;
		const show = (shown: boolean) => {
			root.toggleAttribute(COVER_SHOWN, shown);
			onShown(shown);
		};
		const observer = new IntersectionObserver(([entry]) => show(entry?.isIntersecting === true), {
			root: element.closest("[data-transcript-scroller]"),
			// The list fades its rows out over its top 32px: a headline there no longer reads.
			rootMargin: "-32px 0px 0px 0px",
		});
		observer.observe(element);
		return () => {
			observer.disconnect();
			show(false);
		};
	}, [onShown]);
	return (
		<header data-op-cover="">
			<span aria-hidden="true" data-op-art="">
				<i />
				<i />
				<i>
					<i />
				</i>
			</span>
			<h2 data-op-title="" ref={title}>
				{name}
			</h2>
			{line === undefined ? null : <p>{line}</p>}
		</header>
	);
}

/** The session's place and name over the list's top edge, while no cover says them. Decorative: the rail and the cover name it. */
function RunningHead({ session, hidden }: { readonly session: SessionId; readonly hidden: boolean }) {
	const { name, place } = useSessionName(session);
	return (
		<div aria-hidden="true" data-op-head={hidden ? "hidden" : "shown"}>
			<div>
				{place === undefined ? null : <span>{place}</span>}
				<strong>{name}</strong>
			</div>
		</div>
	);
}

/** What the session is called and the place it is in; none right below Pi, and no name while it loads. */
function useSessionName(session: SessionId): { readonly name: string; readonly place: string | undefined } {
	const names = useNames();
	const target = useMemo(() => ({ kind: "workspace", workspace: session }) as const, [session]);
	const located = useLocate(target);
	if (located.kind !== "ready" || located.placement !== "workspace") return { name: "", place: undefined };
	const at = located.path.at(-2);
	return {
		name: names.place(located.row.kind, located.row.name),
		place: at === undefined || at.kind === Pi.name ? undefined : names.place(at.kind, at.name),
	};
}

/** "Started at 09:12, on This device": what of it is known. */
function useStartLine(session: SessionId): string | undefined {
	const { t } = useMessages(messages);
	const where = useConversationLocation(session, undefined);
	const machines = useMachines(session);
	const chosen = where.kind === "ready" ? where.chosen?.machine : undefined;
	const machine = machines.kind === "ready" ? machines.rows.find((row) => row.machine === chosen)?.name : undefined;
	const at = startedAt(session);
	if (at === undefined) return machine === undefined ? undefined : t("on", machine);
	const date = new Date(at);
	const now = new Date();
	const started =
		date.toDateString() === now.toDateString()
			? t("startedToday", at)
			: date.getFullYear() === now.getFullYear()
				? t("startedThisYear", at)
				: t("startedBefore", at);
	return machine === undefined ? started : t("startedOn", started, machine);
}

/**
 * When the session was made: Pi keeps no such field for a page, but its id is a UUIDv7, whose first 48 bits are that
 * time in milliseconds. `undefined` for an id of another shape.
 */
function startedAt(session: SessionId): number | undefined {
	const [, high, low] = /^([0-9a-f]{8})-([0-9a-f]{4})-7/.exec(session) ?? [];
	return high === undefined || low === undefined ? undefined : Number.parseInt(high + low, 16);
}
