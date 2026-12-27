// A project's colour on the page: the one in effect there, its own or the nearest above it that isn't disabled on the
// way, live. Every reader of one project shares one hold.

import { idOf, type ThingListRow, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { useThing, useThings } from "@earendil-works/pi-roam/v1/web";
import type { CSSProperties } from "react";
import { ProjectColorKind } from "./color-kind.ts";
import { PROJECT_COLORS, type ProjectColor } from "./colors.ts";

/** What a colour's hold reads. */
export const COLOR = ["color"] as const;

/** The colour of `project`; none while it has none, is on its way or may not be read. */
export function useProjectColor(project: WorkspaceId): ProjectColor | undefined {
	const listed = useThings(project, OF_KIND);
	const row = listed.kind === "ready" ? inEffect(listed.rows) : undefined;
	const hold = useThing(ProjectColorKind, project, row && idOf(ProjectColorKind, row), COLOR);
	const color = row !== undefined && hold.kind === "ready" ? hold.held.data.color : "default";
	return color === "default" ? undefined : color;
}

/** The colours a place lists: its own and those above it, nearest last. */
export const OF_KIND = { kind: ProjectColorKind } as const;

/** The row in effect: the nearest not disabled there. */
export function inEffect(rows: readonly ThingListRow[]): ThingListRow | undefined {
	return rows.findLast(({ hidden }) => !hidden);
}

/** The attribute naming the colour of the project an element stands for: `<html>`'s for the project shown. */
export const COLOR_ATTRIBUTE = "data-theme-color";

/** The colour's two hexes as the custom properties a theme's CSS makes its shades of; empty without one. */
export function colorProperties(color: ProjectColor | undefined): Readonly<Record<`--${string}`, string>> {
	if (color === undefined) return {};
	const { light, dark } = PROJECT_COLORS[color];
	return { "--project-light": light, "--project-dark": dark };
}

/** The attribute and the properties for a theme's own element of a project; nothing without a colour. */
export function colored(color: ProjectColor | undefined): {
	readonly [COLOR_ATTRIBUTE]?: ProjectColor;
	readonly style?: CSSProperties;
} {
	return color === undefined ? {} : { [COLOR_ATTRIBUTE]: color, style: colorProperties(color) as CSSProperties };
}
