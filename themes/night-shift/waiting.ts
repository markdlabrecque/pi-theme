// Which sessions wait for the reader: the open requests of their Inbox, by session. One reader for the page
// (`FollowRequests`, in the theme's hold), read again when the Inbox says it changed; the rows only look here.

import { RequestInbox, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { useAction, useHeld, useMe } from "@earendil-works/pi-roam/v1/web";
import { useEffect, useEffectEvent, useSyncExternalStore } from "react";

/** At most this many open requests are looked at; the Inbox itself shows them all. */
const MOST = 100;

const NONE: ReadonlySet<WorkspaceId> = new Set();
let waiting = NONE;
const listeners = new Set<() => void>();

/** Whether a request made in `workspace` waits for the reader. */
export function useAsks(workspace: WorkspaceId): boolean {
	return useSyncExternalStore(subscribe, () => waiting.has(workspace));
}

function subscribe(listener: () => void): () => void {
	listeners.add(listener);
	return () => listeners.delete(listener);
}

function show(next: ReadonlySet<WorkspaceId>): void {
	waiting = next;
	for (const listener of listeners) listener();
}

/** Follows the reader's Inbox while mounted. */
export function FollowRequests(): null {
	const me = useMe();
	const hold = useHeld(RequestInbox, me?.kind === "person" ? {} : undefined, READ);
	const held = hold.kind === "ready" ? hold.held : undefined;
	const revision = held?.data.revision;
	const { overlap } = useAction(held);
	const read = useEffectEvent(async (signal: AbortSignal) => {
		if (held === undefined) return;
		const reply = await overlap((ctx) => held.plain.actionablePage({ limit: MOST }, ctx));
		if (!signal.aborted && reply.kind === "done") show(new Set(reply.value.rows.map((row) => row.workspace)));
	});
	useEffect(() => {
		if (revision === undefined) return;
		const left = new AbortController();
		void read(left.signal);
		return () => left.abort();
	}, [revision]);
	useEffect(() => () => show(NONE), []);
	return null;
}

const READ = ["revision"] as const;
