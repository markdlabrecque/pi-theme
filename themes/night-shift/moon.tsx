// The moon: how Night Shift says an agent is working (it goes through its phases) or has something to read (full).
// A session's row gives it the row's facts (`RowFacts`), and there it also says for how long, or the state in a word:
// Pi draws the marks at the row's end, so the words stand where its marks do.

import type { EpochMs } from "@earendil-works/pi-roam/v1";
import { useMessages } from "@earendil-works/pi-roam/v1/web";
import type { SessionMarkProps } from "@earendil-works/pi-roam/v1/web/sessions";
import type { WorkingMarkProps } from "@earendil-works/pi-roam/v1/web/transcript";
import { createContext, useContext, useEffect, useRef } from "react";
import type { WithBuiltIn } from "../../theme.ts";
import styles from "./night-shift.module.css";
import { words } from "./words.ts";

/** What a session's row tells the marks inside it. */
export type RowFacts = {
	/** When the run going on began; `undefined` while not known. */
	readonly since: EpochMs | undefined;
	/** Whether a request of the session waits for the reader. */
	readonly asks: boolean;
};

/** The row around a mark; none elsewhere (a title bar, a tab). */
export const InRow = createContext<RowFacts | undefined>(undefined);

/** The moon alone: decorative, its placer's words say the state. */
export function Moon({ full = false, className }: { readonly full?: boolean; readonly className?: string }) {
	return (
		<span
			aria-hidden
			className={className === undefined ? styles.moon : `${styles.moon} ${className}`}
			data-moon={full ? "full" : "phases"}
		/>
	);
}

/** `WorkingMark`: the moon; in a session's row with the run's time, or that it waits for the reader. */
export function WorkingMoon({ working, className, BuiltIn }: WithBuiltIn<WorkingMarkProps>) {
	const row = useContext(InRow);
	if (!working)
		return className === undefined ? <BuiltIn working={false} /> : <BuiltIn className={className} working={false} />;
	if (row === undefined) return className === undefined ? <Moon /> : <Moon className={className} />;
	if (row.asks) return <NeedsYou />;
	return (
		<span className={styles.state} data-state="working">
			<Moon />
			{row.since === undefined ? null : <Elapsed since={row.since} />}
		</span>
	);
}

/** `SessionMark`: an answer to read is a full moon; in a session's row, with the state in a word. */
export function StateMark(props: WithBuiltIn<SessionMarkProps>) {
	const { BuiltIn, status } = props;
	const { t } = useMessages(words);
	const row = useContext(InRow);
	if (row?.asks === true && status !== "idle") return <NeedsYou />;
	if (status === "unread")
		return (
			<span aria-label={t("done")} className={styles.state} data-session-mark="unread" data-state="done" role="img">
				<Moon full />
				{row === undefined ? null : t("done")}
			</span>
		);
	if (status === "failed" && row !== undefined)
		return (
			<span className={styles.state} data-state="failed">
				<BuiltIn {...props} />
				<span aria-hidden>{t("failed")}</span>
			</span>
		);
	return <BuiltIn {...props} />;
}

/** A request of the session waits for the reader. */
export function NeedsYou() {
	const { t } = useMessages(words);
	return <span className={styles.needs}>{t("needsYou")}</span>;
}

/** How long since `since`, "0:41" or "1:02:07", counted up in the element each second (no render). */
export function Elapsed({ since }: { readonly since: number }) {
	const element = useRef<HTMLSpanElement>(null);
	useEffect(() => {
		const write = () => {
			if (element.current !== null) element.current.textContent = clock(Date.now() - since);
		};
		write();
		const timer = setInterval(write, 1000);
		return () => clearInterval(timer);
	}, [since]);
	return <span className={styles.clock} ref={element} />;
}

/** `ms` as a clock, never below 0 (the worker's clock and the page's may differ). */
export function clock(ms: number): string {
	const all = Math.max(0, Math.floor(ms / 1000));
	const two = (value: number) => String(value).padStart(2, "0");
	const [hours, minutes, seconds] = [Math.floor(all / 3600), Math.floor(all / 60) % 60, all % 60];
	return hours > 0 ? `${hours}:${two(minutes)}:${two(seconds)}` : `${minutes}:${two(seconds)}`;
}
