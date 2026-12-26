// The Chat tab names the session: the project's monogram and name, then the session's, where the mockup's title bar has
// them. It stays Pi's tab in every way (its drag, keys and menu), so nothing a tab does is lost. While the session
// isn't located, and in any other layout, it is "Chat" as ever.

import { Pi } from "@earendil-works/pi-roam/v1";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { useLocate, useNames, useNarrowViewport } from "@earendil-works/pi-roam/v1/web";
import type { CodingScreenTitleProps } from "@earendil-works/pi-roam/v1/web/coding";
import { useRoute } from "@earendil-works/pi-roam/v1/web/kit";
import type { PaneTabProps } from "@earendil-works/pi-roam/v1/web/layout";
import { useMemo } from "react";
import type { WithBuiltIn } from "../../theme.ts";
import { initials } from "./monogram.ts";
import styles from "./night-shift.module.css";

/** `PaneTab`: Pi's tab, the transcript's named by its session. */
export function Tab({ BuiltIn, ...props }: WithBuiltIn<PaneTabProps>) {
	return props.tab.pane === "transcript" ? <SessionTab {...props} BuiltIn={BuiltIn} /> : <BuiltIn {...props} />;
}

function SessionTab({ BuiltIn, tab, ...props }: WithBuiltIn<PaneTabProps>) {
	const { session } = useShownSession();
	const named = useMemo(
		() => (session === undefined ? tab : { ...tab, title: session, icon: Project }),
		[tab, session],
	);
	return <BuiltIn {...props} tab={named} />;
}

/** The project before the session's name: decorative, as any tab's icon (the rail names both). */
function Project() {
	const { project } = useShownSession();
	if (project === undefined) return null;
	return (
		<span className={styles.crumb}>
			<span className={styles.monogram}>{initials(project)}</span>
			<span className={styles.project}>{project}</span>
			<span className={styles.slash}>/</span>
		</span>
	);
}

/** The names of the session the address shows and of the project it is in; none where it shows no session. */
function useShownSession(): { readonly session: string | undefined; readonly project: string | undefined } {
	const route = useRoute();
	const names = useNames();
	const shown = route.kind === "target" ? route.path.at(-1) : undefined;
	const target = useMemo(
		() => (shown === undefined ? undefined : ({ kind: "workspace", workspace: shown } as const)),
		[shown],
	);
	const located = useLocate(target);
	if (located.kind !== "ready" || located.placement !== "workspace") return NONE;
	if (located.row.kind !== SessionWorkspace.name || located.row.name === "") return NONE;
	const place = located.path.at(-2);
	return {
		session: located.row.name,
		project: place === undefined || place.kind === Pi.name ? undefined : names.place(place.kind, place.name),
	};
}

const NONE = { session: undefined, project: undefined };

/**
 * `CodingScreenTitle`: Pi names the session in the bar once the rail is out of view; from a desktop's width its tab
 * already does, so there the bar says nothing.
 */
export function ScreenTitle(props: CodingScreenTitleProps) {
	const narrow = useNarrowViewport();
	const { session } = useShownSession();
	const { BuiltIn, shows } = props;
	return !narrow && shows.kind === "session" && session !== undefined ? null : <BuiltIn shows={shows} />;
}
