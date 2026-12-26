// Who is in the session, and Share, in the window's title bar instead of above the composer: Pi's own chip, placed as a
// bar item. Only for the session the address shows; a session placed in another app keeps the chip where it was, as a
// bar could not say whose it is.

import type { SessionId } from "@earendil-works/pi-roam/v1";
import { TitleBarItem } from "@earendil-works/pi-roam/v1/web/chrome";
import { useRoute } from "@earendil-works/pi-roam/v1/web/kit";
import type { WithBuiltIn } from "../../theme.ts";
import styles from "./night-shift.module.css";

/** `SessionHere` (see the file's head). */
export function Share({ BuiltIn, session }: WithBuiltIn<{ readonly session: SessionId }>) {
	const route = useRoute();
	const chip = <BuiltIn session={session} />;
	// A session's workspace has its id.
	if (route.kind !== "target" || route.path.at(-1) !== (session as string)) return chip;
	return (
		<TitleBarItem id="pi-theme.night-shift-share">
			<span className={styles.share}>{chip}</span>
		</TitleBarItem>
	);
}
