// A project's row in the rail: Pi's own row with a small planet in place of its folder (`rail.css`), in the project's
// sky or its own colour, lit while a session in the project runs, folded or open.

import { Project } from "@earendil-works/pi-roam/v1/coding";
import type { RailModel, RailRow } from "@earendil-works/pi-roam/v1/web/coding";
import type { ComponentType } from "react";
import { rowTone, useRowColor } from "../../project.ts";
import { colored } from "../../project-color.ts";
import type { WithBuiltIn } from "../../theme.ts";
import { SKIES } from "./tones.ts";

type RowProps = { readonly row: RailRow; readonly model: RailModel };

/** One rail row: a present project's with its planet, any other as Pi draws it. */
export function PlanetRow({ BuiltIn, row, model }: WithBuiltIn<RowProps>) {
	const project = row.kind === "workspace" && row.workspaceKind === Project.name && row.presence.kind === "present";
	return project ? <ProjectRow BuiltIn={BuiltIn} model={model} row={row} /> : <BuiltIn model={model} row={row} />;
}

/** A project's row: its level is followed while the row shows, as an open one's is. */
function ProjectRow({ BuiltIn, row, model }: RowProps & { readonly BuiltIn: ComponentType<RowProps> }) {
	const color = useRowColor(row);
	const level = model.source.useRowLevel(row.workspace, row.path);
	const children = level.kind === "ready" ? level.value.children : undefined;
	const lit = children?.some(({ presence }) => presence.kind === "present" && presence.attention === "working");
	return (
		<div
			data-airglow-lit={lit === true ? "" : undefined}
			data-airglow-planet={color === undefined ? rowTone(row, SKIES) : "own"}
			{...colored(color)}
		>
			<BuiltIn model={model} row={row} />
		</div>
	);
}
