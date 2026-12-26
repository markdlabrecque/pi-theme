// The sign of a working agent (marks.css): the two inks sliding together, in place of Pi's comet.

import type { WorkingMarkProps } from "@earendil-works/pi-roam/v1/web/transcript";

/** Two discs meeting while the agent works, still and faint at rest. Decorative, as the built-in: the words beside it say it. */
export function Discs({ working, className }: WorkingMarkProps) {
	return <span aria-hidden className={className} data-op-discs="" data-working={working ? "" : undefined} />;
}
