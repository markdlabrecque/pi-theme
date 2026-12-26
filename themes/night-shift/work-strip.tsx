// The work strip: on the line of a run, how its time split into thinking, reading, editing and running. The times are
// the conversation's own (when an answer began, when a call ended and how long it took), from the newest entries the
// page holds; a run further back, or one under a second, has none. The strips are rules of a style sheet by the anchor
// Pi gives a run's row, so nothing of the transcript's own elements is touched.

import type { ConversationKey } from "@earendil-works/pi-roam/v1/harness";
import { AgentConversation } from "@earendil-works/pi-roam/v1/sessions";
import { type ConversationView, type EntryRecord, useHeld, useWatch } from "@earendil-works/pi-roam/v1/web";
import type { TranscriptProps } from "@earendil-works/pi-roam/v1/web/transcript";
import { useEffect } from "react";
import type { WithBuiltIn } from "../../theme.ts";

/** `Transcript`: Pi's own, its runs' strips beside it. */
export function TranscriptWithStrips({ BuiltIn, ...props }: WithBuiltIn<TranscriptProps>) {
	return (
		<>
			<BuiltIn {...props} />
			{props.conversation === undefined ? null : (
				<Strips conversation={props.conversation} session={props.session} />
			)}
		</>
	);
}

/** Keeps the strips of a conversation's runs in the page's style while mounted. Draws nothing. */
function Strips({
	session,
	conversation,
}: Pick<TranscriptProps, "session"> & { readonly conversation: ConversationKey }) {
	const hold = useHeld(AgentConversation, { session, conversation }, NO_READ);
	// Cast: the contract keeps the view untyped; it is Durable's (as the transcript reads it).
	const view = useWatch(hold.kind === "ready" ? hold.held.can.read?.view : undefined) as
		| ConversationView
		| null
		| undefined;
	// The same array while only the live part of the view changes, so a streamed token works nothing out again.
	const entries = view?.entries as readonly EntryRecord[] | undefined;
	useEffect(() => {
		if (entries === undefined) return;
		const sheet = new CSSStyleSheet();
		document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
		const draw = () => {
			const runs = runsOf(entries, Date.now());
			sheet.replaceSync(runs.map(ruleOf).join("\n"));
			return runs.some(({ going }) => going);
		};
		const timer = draw() ? setInterval(draw, 1000) : undefined;
		return () => {
			clearInterval(timer);
			document.adoptedStyleSheets = document.adoptedStyleSheets.filter((each) => each !== sheet);
		};
	}, [entries]);
	return null;
}

const NO_READ = [] as const;

/** A kind of work, as the strip colours it. */
export type Work = "think" | "read" | "edit" | "run";

/** A run: its newest step's id (Pi's anchor of its row), whether a call of it still runs, and its time by work. */
export type Run = {
	readonly step: string;
	readonly going: boolean;
	readonly spans: readonly { readonly work: Work; readonly ms: number }[];
};

/** The tools whose time is reading or editing; any other tool's is running. */
const WORK: ReadonlyMap<string, Work> = new Map([
	["read", "read"],
	["grep", "read"],
	["find", "read"],
	["ls", "read"],
	["edit", "edit"],
	["write", "edit"],
]);

/** What a run's entries say, as the page gets them (pi-ai's messages; only what is read here). */
type Message = {
	readonly role: string;
	readonly timestamp?: number;
	readonly content?: string | readonly Part[];
	readonly toolCallId?: string;
	readonly durationMs?: number;
};
type Part = {
	readonly type: string;
	readonly text?: string;
	readonly thinking?: string;
	readonly id?: string;
	readonly name?: string;
};

/** The runs in `entries` that took a second or more, `now` the end of what still runs. */
export function runsOf(entries: readonly EntryRecord[], now: number): readonly Run[] {
	const runs: Run[] = [];
	let spans: { work: Work; ms: number }[] = [];
	let step: string | undefined;
	// The time accounted for so far, and the calls without a result yet.
	let at = 0;
	const open = new Map<string, Work>();
	const spend = (work: Work, until: number) => {
		const ms = until - at;
		if (ms <= 0) return;
		at = until;
		const last = spans.at(-1);
		if (last?.work === work) last.ms += ms;
		else spans.push({ work, ms });
	};
	const flush = () => {
		if (step !== undefined && spans.reduce((sum, { ms }) => sum + ms, 0) >= 1000)
			runs.push({ step, going: open.size > 0, spans });
		spans = [];
		step = undefined;
		open.clear();
	};
	for (const entry of entries) {
		const message = entry.model?.[0] as Message | undefined;
		if (message?.role === "assistant" && typeof message.content === "object") {
			const began = message.timestamp ?? at;
			const parts = message.content;
			if (step === undefined) at = began;
			else spend("think", began);
			if (parts.some((part) => part.type === "thinking" && part.thinking?.trim())) step = `t:${began}`;
			// A text ends the run before it; the calls after it are the next one's (Pi's usual detail).
			if (parts.some((part) => part.type === "text" && part.text?.trim())) {
				flush();
				at = began;
			}
			for (const part of parts)
				if (part.type === "toolCall" && part.id !== undefined) {
					step = part.id;
					open.set(part.id, WORK.get(part.name ?? "") ?? "run");
				}
		} else if (message?.role === "toolResult" && message.toolCallId !== undefined) {
			const work = open.get(message.toolCallId);
			if (work === undefined || message.timestamp === undefined) continue;
			open.delete(message.toolCallId);
			// Before the call began, the model wrote it.
			if (message.durationMs !== undefined) spend("think", message.timestamp - message.durationMs);
			spend(work, message.timestamp);
		} else if (entry.kind !== "pi.system") flush();
	}
	const running = [...open.values()][0];
	if (running !== undefined) spend(running, now);
	flush();
	return runs;
}

/** The least a span is drawn, in percent of the strip, and the least it must be to be drawn at all. */
const LEAST = 3;
const WORTH = 0.5;

/** The rule drawing `run`'s strip: its spans as hard stops of one gradient, a hairline of nothing between two. */
function ruleOf({ step, spans: all }: Run): string {
	const total = all.reduce((sum, { ms }) => sum + ms, 0);
	const spans: { work: Work; ms: number }[] = [];
	for (const { work, ms } of all) {
		if ((ms / total) * 100 < WORTH) continue;
		// What stood between two of a kind may have been too short to show.
		const last = spans.at(-1);
		if (last?.work === work) last.ms += ms;
		else spans.push({ work, ms });
	}
	const shares = spans.map(({ ms }) => Math.max(LEAST, (ms / total) * 100));
	const whole = shares.reduce((sum, share) => sum + share, 0);
	let from = 0;
	const stops = spans.map(({ work }, index) => {
		const to = from + (shares[index]! / whole) * 100;
		const end = index === spans.length - 1 ? "100%" : `calc(${to.toFixed(2)}% - 2px)`;
		const stop = `var(--ns-${work}) ${from.toFixed(2)}% ${end}, transparent ${end} ${to.toFixed(2)}%`;
		from = to;
		return stop;
	});
	const anchor = `[data-scroll-anchor="${CSS.escape(`run:${step}`)}"]`;
	return `${anchor} { --ns-strip: linear-gradient(90deg, ${stops.join(", ")}); --ns-strip-content: ""; }`;
}
