// A row of the rail: Pi's own, in a box of the theme's that carries the project's sky or colour, its monogram, and under an active
// session's name a second line of what goes on. The box takes the row's fill (`night-shift.css`), so both lines are the
// row's, and the whole of it opens the session.

import { idOf } from "@earendil-works/pi-roam/v1";
import {
	AgentKind,
	ROOT_MAIN,
	type RunState,
	type SessionSummary,
	SessionWorkspace,
} from "@earendil-works/pi-roam/v1/sessions";
import { useMessages, useThing, useThings } from "@earendil-works/pi-roam/v1/web";
import type { RailModel, RailRow } from "@earendil-works/pi-roam/v1/web/coding";
import { markOf, reasonOf, TimeAgo, useFailureWords } from "@earendil-works/pi-roam/v1/web/sessions";
import { type CSSProperties, type ReactNode, useEffect, useMemo, useState } from "react";
import { rowTone, useRowColor } from "../../project.ts";
import { colored } from "../../project-color.ts";
import type { WithBuiltIn } from "../../theme.ts";
import { initials, TONES } from "./monogram.ts";
import { InRow, NeedsYou, type RowFacts } from "./moon.tsx";
import styles from "./night-shift.module.css";
import { useAsks } from "./waiting.ts";
import { words } from "./words.ts";

type Props = { readonly row: RailRow; readonly model: RailModel };

/** `RailRowView` (see the file's head). */
export function Row({ BuiltIn, row, model }: WithBuiltIn<Props>) {
	const line = <BuiltIn model={model} row={row} />;
	if (row.kind === "thing")
		return (
			<Box depth={depthOf(row.path.length - model.rootPath.length)} kind="thing" row={row}>
				{line}
			</Box>
		);
	if (row.workspaceKind !== SessionWorkspace.name)
		return (
			<Box depth={undefined} kind="place" row={row}>
				{line}
			</Box>
		);
	return (
		<SessionRow depth={depthOf(row.path.length - model.rootPath.length - 1)} row={row}>
			{line}
		</SessionRow>
	);
}

/** A row's own depth less one: what is in a project stands under the project's monogram, not under its name. */
function depthOf(depth: number): number {
	return Math.max(0, depth - 1);
}

/** The box around a row; `depth` in place of the rail's own, where given. */
function Box({
	row,
	kind,
	depth,
	state,
	children,
}: {
	readonly row: RailRow;
	readonly kind: "place" | "session" | "thing";
	readonly depth: number | undefined;
	readonly state?: string;
	readonly children: ReactNode;
}) {
	const color = useRowColor(row);
	const own = colored(color);
	const style = {
		...own.style,
		...(depth === undefined ? undefined : { "--rail-depth": depth }),
		...(kind === "place" ? { "--ns-initials": JSON.stringify(initials(row.name)) } : undefined),
	} as CSSProperties;
	return (
		<div
			{...own}
			data-ns-row={kind}
			data-ns-state={state}
			data-ns-tone={color === undefined ? rowTone(row, TONES) : undefined}
			style={style}
		>
			{children}
		</div>
	);
}

type WorkspaceRow = Extract<RailRow, { readonly kind: "workspace" }>;

/** A session's row, with what it is doing. */
function SessionRow({
	row,
	depth,
	children,
}: {
	readonly row: WorkspaceRow;
	readonly depth: number;
	readonly children: ReactNode;
}) {
	const { presence } = row;
	const status = presence.kind === "present" ? markOf(presence) : "idle";
	const asks = useAsks(row.workspace);
	const [told, setTold] = useState<Work>();
	const work = status === "working" ? told : undefined;
	const since = work?.startedAt;
	const facts = useMemo((): RowFacts => ({ since, asks }), [since, asks]);
	return (
		<Box depth={depth} kind="session" row={row} state={asks ? "asks" : status}>
			<InRow value={facts}>{children}</InRow>
			{status === "working" ? <ReadWork onWork={setTold} row={row} /> : null}
			{status === "working" ? (
				work === undefined ? null : (
					<SecondLine>
						<StepWords step={work.step} />
					</SecondLine>
				)
			) : status === "failed" && presence.kind === "present" ? (
				<Failure reason={reasonOf(presence)} />
			) : status === "unread" && presence.kind === "present" ? (
				<SecondLine>
					<TimeAgo at={presence.touchedAt} />
				</SecondLine>
			) : asks ? (
				// At rest Pi draws no mark at the row's end for the words to stand in.
				<div className={styles.second}>
					<NeedsYou />
				</div>
			) : null}
		</Box>
	);
}

/** The line under a session's name. Quiet for assistive technology: it changes with each step. */
function SecondLine({ children }: { readonly children: ReactNode }) {
	return (
		<div aria-hidden className={styles.second}>
			{children}
		</div>
	);
}

/** Why a session failed, in Pi's words. */
function Failure({ reason }: { readonly reason: string | undefined }) {
	const why = useFailureWords(reason === undefined ? undefined : { reason }) ?? reason;
	return why === undefined ? null : <SecondLine>{why}</SecondLine>;
}

/** A busy conversation's work, as the session's agent reports it. */
type Work = NonNullable<Extract<RunState, { readonly kind: "busy" }>["work"]>;

/** What the agent does now: the tools it runs by name, or that it thinks. */
function StepWords({ step }: { readonly step: Work["step"] }) {
	const { t } = useMessages(words);
	switch (step.kind) {
		case "tools":
			return <span className={styles.tools}>{[...new Set(step.names)].join(", ")}</span>;
		case "compacting":
			return t("compacting");
		case "thinking":
			return t("thinking");
		case "working":
			return t("atWork");
	}
}

/** Tells the work of a session's main conversation, held only while the session works. Draws nothing. */
function ReadWork({
	row,
	onWork,
}: {
	readonly row: WorkspaceRow;
	readonly onWork: (work: Work | undefined) => void;
}): null {
	const listed = useThings(row.workspace, AGENT);
	const nearest = listed.kind === "ready" ? listed.rows.at(-1) : undefined;
	// Only the session's own: a row from above is no session's agent.
	const agent = nearest?.from === null ? idOf(AgentKind, nearest) : undefined;
	const hold = useThing(AgentKind, row.workspace, agent, CONVERSATIONS);
	// The kind's summary in use is `SessionSummary` (as Pi's own row reads it).
	const summary = row.presence.kind === "present" ? (row.presence.summary as SessionSummary | null) : null;
	const main = summary?.main ?? ROOT_MAIN;
	const rows = hold.kind === "ready" ? hold.held.data.conversations.rows : undefined;
	const busy = [rows?.find(({ conversation }) => conversation === main), ...(rows ?? [])].find(
		(each) => each?.run.kind === "busy",
	);
	const work = busy?.run.kind === "busy" ? busy.run.work : undefined;
	useEffect(() => onWork(work), [work, onWork]);
	return null;
}

const AGENT = { kind: AgentKind } as const;
const CONVERSATIONS = ["conversations"] as const;
