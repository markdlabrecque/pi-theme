// The rail's rows with this theme's marks: a project's stamp in its folder's place, a session's status before its name
// (rail.css puts the built-in mark there). The rows stay Pi's: their menus, folds, drags and keys are the built-in's.

import { Project } from "@earendil-works/pi-roam/v1/coding";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { RailRowView } from "@earendil-works/pi-roam/v1/web/coding";
import type { CSSProperties } from "react";
import { rowTone } from "../../project.ts";
import { type ThemedComponent, themed } from "../../theme.ts";
import { STAMPS, type Stamp } from "./stamps.ts";

/** A rail row, marked for rail.css, a project's with its stamp over the folder icon. */
export const railRow: ThemedComponent = themed(RailRowView, ({ BuiltIn, ...props }) => {
	const { row } = props;
	const kind = row.kind === "workspace" ? row.workspaceKind : undefined;
	const project = kind === Project.name;
	const stamp = project ? STAMPS[rowTone(row, STAMPS.length)] : undefined;
	const what = kind === SessionWorkspace.name ? "session" : project ? "project" : "other";
	return (
		<div data-op-row={what}>
			<BuiltIn {...props} />
			{stamp === undefined ? null : <StampMark stamp={stamp} />}
		</div>
	);
});

/** Two discs on a square of paper, plum where they overlap; decorative. */
function StampMark({ stamp: [ax, ay, as, bx, by, bs, a, b] }: { readonly stamp: Stamp }) {
	return (
		<span aria-hidden="true" data-op-stamp="">
			<i style={disc(ax, ay, as, `var(--op-${a})`)} />
			<i style={disc(bx, by, bs, `var(--op-${b})`)} />
			<i style={{ ...disc(ax, ay, as, "none"), overflow: "hidden" }}>
				<i style={disc(bx - ax, by - ay, bs, "var(--op-lens)")} />
			</i>
		</span>
	);
}

/** A disc `size` across with its box at `left`, `top`. */
function disc(left: number, top: number, size: number, background: string): CSSProperties {
	return { left, top, inlineSize: size, blockSize: size, background };
}
