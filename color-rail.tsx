// The project's icon in the sidebar under Pi's own look, in the project's colour. It is one style sheet with a rule per
// coloured project the rail shows, so no component of Pi's is replaced and a rail without a coloured project has nothing
// of this. The themes draw their own mark of a project and take the colour there (`useRowColor`).

import type { WorkspaceId } from "@earendil-works/pi-roam/v1";
import { Project } from "@earendil-works/pi-roam/v1/coding";
import type { HeldLevel, LevelAnswer, RailModel, RailRow } from "@earendil-works/pi-roam/v1/web/coding";
import { useLayoutEffect, useState } from "react";
import { PROJECT_COLORS, type ProjectColor } from "./colors.ts";
import { useProjectColor } from "./project-color.ts";
import { STYLE_ATTRIBUTE } from "./style.ts";

type Tinting = { readonly model: RailModel; readonly tints: Tints };

/** A section of the rail that draws nothing: it follows the projects whose rows show, folds left out. */
export function RailTints({ model }: { readonly model: RailModel }) {
	const [tints] = useState(() => new Tints());
	return <Level answer={model.source.useLevel(model.root, model.rootPath)} model={model} tints={tints} />;
}

/** The places of an open level. */
function Level({ answer, model, tints }: Tinting & { readonly answer: LevelAnswer<HeldLevel> }) {
	if (answer.kind !== "ready") return null;
	return model
		.level(answer.value)
		.places.map((row) => <Place key={row.workspace} model={model} row={row} tints={tints} />);
}

/** One place: its icon's colour, and what is open below it. */
function Place({ row, model, tints }: Tinting & { readonly row: RailRow }) {
	const opening = model.state.useOpening(row.workspace);
	if (row.kind !== "workspace") return null;
	if (row.presence.kind === "inert") return <OwnLevel model={model} row={row} tints={tints} />;
	return (
		<>
			{row.workspaceKind === Project.name ? <Tint project={row.workspace} tints={tints} /> : null}
			{opening === "folded" ? null : <OpenLevel model={model} row={row} tints={tints} />}
		</>
	);
}

/** A level the reader only passes through: it always shows, and no row holds it. */
function OwnLevel({ row, ...rest }: Tinting & { readonly row: RailRow }) {
	return <Level answer={rest.model.source.useLevel(row.workspace, row.path)} {...rest} />;
}

/** A place's open level, which its row holds already. */
function OpenLevel({ row, ...rest }: Tinting & { readonly row: RailRow }) {
	return <Level answer={rest.model.source.useRowLevel(row.workspace, row.path)} {...rest} />;
}

/** Keeps `project`'s colour in the sheet while its row shows. */
function Tint({ project, tints }: { readonly project: WorkspaceId; readonly tints: Tints }): null {
	const color = useProjectColor(project);
	useLayoutEffect(() => {
		if (color === undefined) return;
		tints.set(project, color);
		return () => tints.set(project, undefined);
	}, [project, color, tints]);
	return null;
}

/** The sheet of the coloured projects' rules, on the document only while there is one. */
class Tints {
	readonly #colors = new Map<WorkspaceId, ProjectColor>();
	readonly #sheet = new CSSStyleSheet();

	set(project: WorkspaceId, color: ProjectColor | undefined): void {
		if (color === undefined) this.#colors.delete(project);
		else this.#colors.set(project, color);
		this.#sheet.replaceSync([...this.#colors].map(([id, name]) => ruleOf(id, name)).join("\n"));
		const others = document.adoptedStyleSheets.filter((sheet) => sheet !== this.#sheet);
		document.adoptedStyleSheets = this.#colors.size === 0 ? others : [...others, this.#sheet];
	}
}

/**
 * The project's fold in `color`: its folder, and the chevron that takes the folder's place; only under Pi's own look. A
 * device without hover shows the chevron alone, too thin to carry a colour: it stands on a disc of it there.
 */
function ruleOf(project: WorkspaceId, color: ProjectColor): string {
	const { light, dark } = PROJECT_COLORS[color];
	const fold = `:root:not([${STYLE_ATTRIBUTE}]) [data-coding-fold=${JSON.stringify(project)}]`;
	return `${fold} > span { color: light-dark(${light}, ${dark}); }
@media (hover: none) {
	${fold} > [aria-hidden] { border-radius: 50%; background: color-mix(in srgb, currentColor 24%, transparent); }
}`;
}
