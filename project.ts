// How a theme colours per project. A theme says how many looks it has (`ThemeModule.tones`); a project gets one of them
// by its id, the same on every page and device. The project shown is on `<html>` (`data-theme-tone="2"`); a rail row's
// is `rowTone(row, tones)`, for the theme's own row to put on its element. Two projects may share a look.

import { PI_WORKSPACE, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { useWorkspace } from "@earendil-works/pi-roam/v1/web";
import type { RailRow } from "@earendil-works/pi-roam/v1/web/coding";
import { useRoute } from "@earendil-works/pi-roam/v1/web/kit";
import { useLayoutEffect } from "react";

/** The attribute on `<html>` with the look of the project shown; absent where no project shows. */
export const TONE_ATTRIBUTE = "data-theme-tone";

/** The look of `project`, from 0 to `tones - 1`. */
export function toneOf(project: WorkspaceId, tones: number): number {
	// FNV-1a: ids made one after the other differ in few characters, and still spread.
	let hash = 0x811c9dc5;
	for (let i = 0; i < project.length; i++) hash = Math.imul(hash ^ project.charCodeAt(i), 0x01000193);
	return ((hash ^ (hash >>> 15)) >>> 0) % tones;
}

/** The project a rail row belongs to: itself, or the place its session or thing is in. */
export function projectOfRow(row: RailRow): WorkspaceId {
	const session = row.kind === "workspace" && row.workspaceKind === SessionWorkspace.name;
	return (session ? row.path.at(-2) : undefined) ?? row.workspace;
}

/** The look of the project a rail row belongs to. */
export function rowTone(row: RailRow, tones: number): number {
	return toneOf(projectOfRow(row), tones);
}

/** The project the page shows: the place, or the one its session is in; `undefined` on Home, Pi's own page and while unknown. */
export function useShownProject(): WorkspaceId | undefined {
	const route = useRoute();
	const path = route.kind === "target" ? route.path : [];
	const last = path.length > 1 ? path.at(-1) : undefined;
	const hold = useWorkspace(last ?? PI_WORKSPACE, INFO);
	if (last === undefined || hold.kind !== "ready") return undefined;
	if (hold.held.data.info.kind !== SessionWorkspace.name) return last;
	// A session right below Pi is in no project.
	return path.length > 2 ? path.at(-2) : undefined;
}

/** Keeps the shown project's look on `<html>` while the caller is mounted; nothing for a theme with none (0). */
export function useToneOnRoot(tones: number): void {
	const project = useShownProject();
	const tone = tones === 0 || project === undefined ? undefined : toneOf(project, tones);
	useLayoutEffect(() => {
		if (tone === undefined) return;
		const root = document.documentElement;
		root.setAttribute(TONE_ATTRIBUTE, String(tone));
		return () => root.removeAttribute(TONE_ATTRIBUTE);
	}, [tone]);
}

/** What the shown place's hold reads. */
const INFO = ["info"] as const;
