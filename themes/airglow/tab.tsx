// The conversation's tab, as the window's title: the session's name and the project it is in, where Pi says "Chat".
// It stays Pi's tab, with its menu, its drag and its keys; every other tab is Pi's as it is.

import { useNarrowViewport } from "@earendil-works/pi-roam/v1/web";
import type { CodingScreenTitleProps } from "@earendil-works/pi-roam/v1/web/coding";
import type { PaneTabProps } from "@earendil-works/pi-roam/v1/web/layout";
import type { CSSProperties } from "react";
import type { WithBuiltIn } from "../../theme.ts";
import { useShownSession } from "./sky.tsx";

/** The pane id of a session's main conversation in the coding app's area. */
const CONVERSATION = "transcript";

/** One tab of a band. */
export function SessionTab({ BuiltIn, ...props }: WithBuiltIn<PaneTabProps>) {
	return props.tab.pane === CONVERSATION ? <TitleTab BuiltIn={BuiltIn} {...props} /> : <BuiltIn {...props} />;
}

/** The conversation's tab, once the page knows the session it shows; until then, and in another app's pane, Pi's. */
function TitleTab({ BuiltIn, ...props }: WithBuiltIn<PaneTabProps>) {
	const session = useShownSession();
	if (session === undefined || session.name === "") return <BuiltIn {...props} />;
	const { name, place } = session;
	// The place is drawn by CSS after the name (`panes.css`), so the tab's name for assistive technology is the session.
	const style = place === undefined ? undefined : ({ "--airglow-place": JSON.stringify(place) } as CSSProperties);
	return (
		<span data-airglow-title="" style={style}>
			<BuiltIn {...props} tab={{ ...props.tab, title: name }} />
		</span>
	);
}

/** The bar's title while the rail is out of view: on a desktop the conversation's tab names the session already. */
export function ScreenTitle({ shows, BuiltIn }: CodingScreenTitleProps) {
	const narrow = useNarrowViewport();
	return shows.kind === "session" && !narrow ? null : <BuiltIn shows={shows} />;
}
