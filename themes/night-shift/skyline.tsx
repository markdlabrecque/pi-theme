// The head of the rail: the shown project's sky over a city, one lit window for each session with an agent at work, and
// the count in words. A section of the rail's header, drawn behind New and Search (`night-shift.css` keeps the header in
// place while the list scrolls under it). The count is read from the same levels the rail draws, folded ones too.

import type { WorkspaceId } from "@earendil-works/pi-roam/v1";
import { useMessages } from "@earendil-works/pi-roam/v1/web";
import type { RailModel } from "@earendil-works/pi-roam/v1/web/coding";
import { markOf } from "@earendil-works/pi-roam/v1/web/sessions";
import { memo, useCallback, useEffect, useMemo, useState } from "react";
import styles from "./night-shift.module.css";
import { words } from "./words.ts";

/** The rail's header section (see the file's head). */
export function Skyline({ model }: { readonly root: WorkspaceId; readonly model: RailModel }) {
	const { t } = useMessages(words);
	const [count, setCount] = useState<number>();
	const told = useCallback((_: WorkspaceId, working: number) => setCount(working), []);
	return (
		<>
			<Working model={model} onCount={told} path={model.rootPath} workspace={model.root} />
			<div aria-hidden className={styles.sky}>
				<svg aria-hidden="true" className={styles.stars} height="100" width="1088">
					{STARS.map(([x, y, r, opacity]) => (
						<circle cx={x} cy={y} key={x} opacity={opacity} r={r} />
					))}
				</svg>
				<City lit={count ?? 0} />
			</div>
			<output className={styles.lights} data-lights={count === undefined || count === 0 ? "off" : "on"}>
				{count === undefined ? null : count === 0 ? t("quiet") : t("working", count)}
			</output>
		</>
	);
}

/** Tells how many sessions at `workspace` and below have an agent working. Draws nothing. */
function Working({
	model,
	workspace,
	path,
	onCount,
}: {
	readonly model: RailModel;
	readonly workspace: WorkspaceId;
	readonly path: readonly WorkspaceId[];
	readonly onCount: (workspace: WorkspaceId, working: number) => void;
}) {
	const answer = model.source.useLevel(workspace, path);
	const level = answer.kind === "ready" ? model.level(answer.value) : undefined;
	const [below, setBelow] = useState<ReadonlyMap<WorkspaceId, number>>(NOTHING);
	const told = useCallback(
		(place: WorkspaceId, working: number) =>
			setBelow((before) => (before.get(place) === working ? before : new Map(before).set(place, working))),
		[],
	);
	const count = useMemo(() => {
		if (level === undefined) return undefined;
		const own = level.sessions.filter(
			(row) => row.kind === "workspace" && row.presence.kind === "present" && markOf(row.presence) === "working",
		).length;
		// A place that left the level may still be in the map.
		return level.places.reduce((sum, { workspace: place }) => sum + (below.get(place) ?? 0), own);
	}, [level, below]);
	useEffect(() => {
		if (count !== undefined) onCount(workspace, count);
	}, [workspace, count, onCount]);
	return level?.places.map((place) => (
		<Working key={place.workspace} model={model} onCount={told} path={place.path} workspace={place.workspace} />
	));
}

const NOTHING: ReadonlyMap<WorkspaceId, number> = new Map();

/** The city, `lit` of its windows lit. */
const City = memo(function City({ lit }: { readonly lit: number }) {
	const on = new Set(ORDER.slice(0, lit));
	return (
		<svg aria-hidden="true" className={styles.city} height={CITY_HEIGHT} width={BLOCK * BLOCKS}>
			<path className={styles.buildings} d={BUILDINGS} />
			<path className={styles.antenna} d={ANTENNAS} />
			{WINDOWS.map(({ x, y }, index) => (
				<rect
					className={styles.window}
					data-lit={on.has(index) ? "" : undefined}
					height="4.5"
					// biome-ignore lint/suspicious/noArrayIndexKey: the windows never change places.
					key={index}
					width="3"
					x={x}
					y={y}
				/>
			))}
		</svg>
	);
});

const CITY_HEIGHT = 62;
/** One stretch of the city as wide as the rail at first; repeated so a wider rail has one too. */
const BLOCK = 272;
const BLOCKS = 4;

/** The buildings of a stretch: x, width, height. */
const HOUSES = [
	[0, 22, 24],
	[22, 16, 38],
	[38, 24, 18],
	[62, 14, 46],
	[76, 26, 29],
	[102, 18, 15],
	[120, 20, 41],
	[140, 12, 26],
	[152, 26, 34],
	[178, 16, 20],
	[194, 18, 52],
	[212, 24, 27],
	[236, 14, 37],
	[250, 22, 21],
] as const;

const PLACED = Array.from({ length: BLOCKS }, (_, block) =>
	HOUSES.map(([x, width, height]) => ({ x: x + block * BLOCK, width, height })),
).flat();

const BUILDINGS = PLACED.map(
	({ x, width, height }) => `M${x} ${CITY_HEIGHT}v${-height}h${width + 0.5}v${height}z`,
).join("");

const ANTENNAS = Array.from({ length: BLOCKS }, (_, block) => `M${203 + block * BLOCK} 10V3`).join("");

const WINDOWS = PLACED.flatMap(({ x, width, height }, house) => {
	const columns = Math.floor((width - 5) / 6);
	const inset = (width - columns * 6 + 3) / 2;
	return Array.from({ length: Math.floor((height - 8) / 8) }, (_, row) =>
		Array.from({ length: columns }, (_, column) => ({
			house,
			x: x + inset + column * 6,
			y: CITY_HEIGHT - height + 5 + row * 8,
		})),
	).flat();
});

/**
 * The order windows light up in: spread over the stretch always in sight first, a step coprime to its windows, so the
 * same number of agents always lights the same ones.
 */
const ORDER = (() => {
	const near = WINDOWS.filter(({ house }) => house < HOUSES.length).length;
	const step = [37, 41, 43].find((candidate) => near % candidate !== 0) ?? 1;
	const first = Array.from({ length: near }, (_, index) => (17 + index * step) % near);
	return [...first, ...Array.from({ length: WINDOWS.length - near }, (_, index) => near + index)];
})();

/** The stars: x, y, radius, opacity. */
const STARS = Array.from({ length: BLOCKS }, (_, block) =>
	(
		[
			[22, 12, 0.8, 1],
			[118, 84, 0.8, 0.6],
			[131, 9, 0.7, 0.7],
			[154, 62, 0.7, 0.6],
			[178, 24, 1, 1],
			[214, 56, 0.8, 0.8],
			[243, 82, 0.9, 0.5],
			[251, 17, 0.7, 0.6],
		] as const
	).map(([x, y, r, opacity]) => [x + block * BLOCK, y, r, opacity] as const),
).flat();
