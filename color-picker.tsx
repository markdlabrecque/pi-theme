// Picking a project's colour: twelve dots and the default, a pick saved at once. They show in two places: the Settings of
// a "Project color" (the kind's own part), and a sheet the project's menu in the sidebar opens, which makes the project's
// "Project color" at the first pick, so nobody has to add one first.

import { idOf, mayMake, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { Project } from "@earendil-works/pi-roam/v1/coding";
import {
	CheckIcon,
	ErrorLine,
	FolderIcon,
	NotAvailable,
	RowNote,
	SheetFrame,
	type ThingSettingsProps,
	useAction,
	useMakeIn,
	useMessages,
	useSheet,
	useThing,
	useThings,
	useWorkspace,
} from "@earendil-works/pi-roam/v1/web";
import type { RailAction } from "@earendil-works/pi-roam/v1/web/coding";
import { type ComponentType, type CSSProperties, useEffect, useId, useState } from "react";
import { ProjectColorKind } from "./color-kind.ts";
import styles from "./color-picker.module.css";
import { COLOR_NAMES, type ColorChoice } from "./colors.ts";
import { messages } from "./messages.ts";
import { themePlugin } from "./plugin.ts";
import { COLOR, colorProperties, inEffect, OF_KIND } from "./project-color.ts";

/** The dots, `value` chosen; without `onPick` they only show it. */
function ColorDots({
	value,
	onPick,
}: {
	readonly value: ColorChoice;
	readonly onPick: ((next: ColorChoice) => void) | undefined;
}) {
	const { t } = useMessages(messages);
	const id = useId();
	return (
		<fieldset className={styles.choice} data-project-colors={value}>
			<legend className={styles.chosen}>
				{t("projectColor")}: <strong>{t(value)}</strong>
			</legend>
			<div className={styles.dots}>
				{CHOICES.map((choice) => (
					<label className={styles.option} data-project-color={choice} key={choice} title={t(choice)}>
						<input
							aria-label={t(choice)}
							checked={value === choice}
							className={styles.input}
							// Not `disabled`: a reader still finds which one is chosen.
							aria-disabled={onPick === undefined}
							name={id}
							onChange={() => onPick?.(choice)}
							type="radio"
							value={choice}
						/>
						{choice === "default" ? (
							<span aria-hidden className={`${styles.dot} ${styles.plain}`}>
								<FolderIcon />
							</span>
						) : (
							<span aria-hidden className={styles.dot} style={colorProperties(choice) as CSSProperties}>
								<CheckIcon />
							</span>
						)}
					</label>
				))}
			</div>
		</fieldset>
	);
}

/** The choices, in order. */
const CHOICES: readonly ColorChoice[] = ["default", ...COLOR_NAMES];

/**
 * What the dots show and do over `stored`: a pick shows at once and stands until the stored colour follows it, or until it
 * is refused (`error` says why).
 */
function usePick(stored: ColorChoice, save: (next: ColorChoice, ctx: SaveContext) => Promise<unknown>) {
	const action = useAction();
	const [picked, setPicked] = useState<{ readonly from: ColorChoice; readonly to: ColorChoice }>();
	if (picked !== undefined && picked.from !== stored) setPicked(undefined);
	const pick = async (to: ColorChoice) => {
		setPicked({ from: stored, to });
		const saved = await action.overlap((ctx) => save(to, ctx));
		if (saved.kind !== "done") setPicked(undefined);
	};
	return { value: picked?.to ?? stored, pick, pending: action.pending, error: action.error };
}

/** The context a call gets from an action. */
type SaveContext = Parameters<Parameters<ReturnType<typeof useAction>["overlap"]>[0]>[0];

/** The Settings part of a "Project color". */
export function ColorSettings({ held, readOnly }: ThingSettingsProps<typeof ProjectColorKind, typeof COLOR>) {
	const { t } = useMessages(messages);
	const edit = readOnly ? undefined : held.can.edit;
	const { value, pick, error } = usePick(held.data.color, async (color, ctx) => edit?.setColor({ color }, ctx));
	return (
		<div className={styles.part}>
			<RowNote>{t("projectColorLine")}</RowNote>
			<ColorDots onPick={edit === undefined ? undefined : pick} value={value} />
			<ErrorLine text={error} />
		</div>
	);
}

/** A project's colour in the sheet: its own changed, or the first one made. */
function ChooseColor({ project }: { readonly project: WorkspaceId }) {
	const { t } = useMessages(messages);
	const makeIn = useMakeIn();
	const listed = useThings(project, OF_KIND);
	const place = useWorkspace(project, MAKES);
	const row = listed.kind === "ready" ? inEffect(listed.rows) : undefined;
	const hold = useThing(ProjectColorKind, project, row && idOf(ProjectColorKind, row), COLOR);
	const held = row !== undefined && hold.kind === "ready" ? hold.held : undefined;
	// One from above shows here; a pick gives the project its own.
	const edit = row?.from === null ? held?.can.edit : undefined;
	const makes = place.kind === "ready" && mayMake(place.held.data.makes, ProjectColorKind);
	const { value, pick, pending, error } = usePick(held?.data.color ?? "default", async (color, ctx) => {
		if (edit !== undefined) await edit.setColor({ color }, ctx);
		else await makeIn(project, ProjectColorKind, { name: t("projectColor"), input: { color } }, ctx);
	});
	if (listed.kind === "failed") return <ErrorLine text={listed.error} />;
	if (listed.kind === "unavailable") return <NotAvailable />;
	if (listed.kind === "loading" || place.kind === "loading") return null;
	// While the first pick makes the project's own, another would make a second.
	const may = edit !== undefined || makes || pending || (row !== undefined && hold.kind === "loading");
	const choose = edit !== undefined ? pick : (next: ColorChoice) => (makes && !pending ? pick(next) : undefined);
	return (
		<div className={styles.part}>
			<RowNote>{t("projectColorLine")}</RowNote>
			<ColorDots onPick={may ? choose : undefined} value={value} />
			{may ? null : <RowNote>{t("projectColorReadOnly")}</RowNote>}
			<ErrorLine text={error} />
		</div>
	);
}

/** What the sheet reads of the project: what the reader may make there. */
const MAKES = ["makes"] as const;

/** The item of a project's menu in the sidebar, and what draws the sheet it opens, mounted for the page's life. */
export function colorSheet(): { readonly action: RailAction; readonly Hold: ComponentType } {
	type Asked = { readonly project: WorkspaceId; readonly name: string };
	let ask: ((asked: Asked) => void) | undefined;
	return {
		action: {
			id: themePlugin.id("project-color"),
			title: messages.message("projectColor"),
			icon: DotsIcon,
			order: 80,
			appliesTo: (row) =>
				row.kind === "workspace" && row.workspaceKind === Project.name && row.presence.kind === "present",
			run: async (row) => {
				// Once the menu closed: on a phone it is a sheet too, and takes one opened over it along.
				setTimeout(() => ask?.({ project: row.workspace, name: row.name }), 0);
			},
		},
		Hold: function ColorSheet() {
			const sheet = useSheet();
			const { open } = sheet;
			const [asked, setAsked] = useState<Asked>();
			useEffect(() => {
				ask = (next) => {
					setAsked(next);
					open(SHEET);
				};
				return () => {
					ask = undefined;
				};
			}, [open]);
			return asked !== undefined && sheet.isOpen(SHEET) ? (
				<SheetFrame onClose={() => sheet.close()} title={asked.name}>
					<ChooseColor key={asked.project} project={asked.project} />
				</SheetFrame>
			) : null;
		},
	};
}

/** The sheet's name among this component's. */
const SHEET = "color";

/** Four dots: the kind's icon and the menu item's. */
export function DotsIcon() {
	return (
		<svg aria-hidden="true" fill="currentColor" height="1em" viewBox="0 0 24 24" width="1em">
			<circle cx="7.5" cy="7.5" r="3.5" />
			<circle cx="16.5" cy="7.5" r="3.5" />
			<circle cx="7.5" cy="16.5" r="3.5" />
			<circle cx="16.5" cy="16.5" r="3.5" />
		</svg>
	);
}
