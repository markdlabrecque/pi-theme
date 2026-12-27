// How a theme colours per project. A theme says how many looks it has (`ThemeModule.tones`); a project gets one of them
// by its id, the same on every page and device. The project shown is on `<html>` (`data-theme-tone="2"`); a rail row's
// is `rowTone(row, tones)`, for the theme's own row to put on its element. Two projects may share a look. A project with
// a colour of its own (`project-color.ts`) has that in place of the look: `<html data-theme-color="teal">`, and
// `useRowColor(row)` for a row.

import { PI_WORKSPACE, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { useWorkspace } from "@earendil-works/pi-roam/v1/web";
import type { RailRow } from "@earendil-works/pi-roam/v1/web/coding";
import { useRoute } from "@earendil-works/pi-roam/v1/web/kit";
import { useLayoutEffect } from "react";
import type { ProjectColor } from "./colors.ts";
import { COLOR_ATTRIBUTE, colorProperties, useProjectColor } from "./project-color.ts";
import { toneOf } from "./tone.ts";

export { toneOf };

/** The attribute on `<html>` with the look of the project shown; absent where no project shows. */
export const TONE_ATTRIBUTE = "data-theme-tone";

/** The project a rail row belongs to: itself, or the place its session or thing is in. */
export function projectOfRow(row: RailRow): WorkspaceId {
	const session = row.kind === "workspace" && row.workspaceKind === SessionWorkspace.name;
	return (session ? row.path.at(-2) : undefined) ?? row.workspace;
}

/** The look of the project a rail row belongs to. */
export function rowTone(row: RailRow, tones: number): number {
	return toneOf(projectOfRow(row), tones);
}

/** The colour of the project a rail row belongs to; none without one. */
export function useRowColor(row: RailRow): ProjectColor | undefined {
	return useProjectColor(projectOfRow(row));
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

/** Keeps `project`'s colour on `<html>` while mounted, else its look among `tones`. Draws nothing. */
export function ProjectOnRoot({ project, tones }: { readonly project: WorkspaceId; readonly tones: number }): null {
	const color = useProjectColor(project);
	const tone = toneOf(project, tones);
	useLayoutEffect(() => {
		const root = document.documentElement;
		const [name, value] = color === undefined ? [TONE_ATTRIBUTE, String(tone)] : [COLOR_ATTRIBUTE, color];
		const properties = Object.entries(colorProperties(color));
		root.setAttribute(name, value);
		for (const [property, hex] of properties) root.style.setProperty(property, hex);
		return () => {
			root.removeAttribute(name);
			for (const [property] of properties) root.style.removeProperty(property);
		};
	}, [color, tone]);
	return null;
}

/** What the shown place's hold reads. */
const INFO = ["info"] as const;
