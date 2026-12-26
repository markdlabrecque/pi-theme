// The Style row of the person's settings: Pi's own look and each theme as a small picture of itself, in the scheme the
// page shows, a pick saved at once on all of the person's pages.

import { ErrorLine, useAction, useMessages } from "@earendil-works/pi-roam/v1/web";
import { type PreferenceControlProps, usePreference } from "@earendil-works/pi-roam/v1/web/preferences";
import { type CSSProperties, useId } from "react";
import type { SchemeColors, ThemeAbout } from "./about.ts";
import { messages } from "./messages.ts";
import { type StyleValue, ThemeStyle } from "./style.ts";
import styles from "./switcher.module.css";
import { THEME_ABOUTS } from "./themes/about.ts";

/** The choice of a style (see the file's head). */
export function StylePicker({ label, description }: PreferenceControlProps) {
	const [style, set] = usePreference(ThemeStyle);
	const { t } = useMessages(messages);
	const action = useAction();
	const id = useId();
	const pick = (next: StyleValue) => void action.overlap((ctx) => set(next, ctx));
	return (
		<li className={styles.row} data-preference-choice={ThemeStyle.name}>
			<fieldset aria-describedby={`${id}-line`} className={styles.choice}>
				<legend className={styles.label}>{label}</legend>
				<p className={styles.line} id={`${id}-line`}>
					{description}
				</p>
				<div className={styles.options}>
					{OPTIONS.map(({ value, name, look }) => (
						<label className={styles.option} data-style-option={value} key={value}>
							<input
								checked={style === value}
								className={styles.input}
								name={id}
								onChange={() => pick(value)}
								type="radio"
								value={value}
							/>
							<Miniature look={look} />
							<span className={styles.name}>{name ?? t("piDefault")}</span>
						</label>
					))}
				</div>
			</fieldset>
			{action.error === undefined ? null : <ErrorLine text={action.error} />}
		</li>
	);
}

/** What a miniature is drawn from. */
type Look = Pick<ThemeAbout, "canvas" | "swatch">;

/** Pi's own look: the `pi` brand's canvas and greys. */
const PI_LOOK: Look = {
	canvas: { light: "#fcfcfc", dark: "#1b1b1b" },
	swatch: {
		rail: { light: "#f1f1f1", dark: "#262626" },
		message: { light: "#e6e6e6", dark: "#383838" },
		accent: { light: "#1b1b1b", dark: "#f1f1f1" },
	},
};

/** The row's options, in order; `name` left out: Pi's own look, in the reader's language. */
const OPTIONS: readonly { readonly value: StyleValue; readonly name?: string; readonly look: Look }[] = [
	{ value: "default", look: PI_LOOK },
	...THEME_ABOUTS.map((about) => ({ value: about.id, name: about.name, look: about })),
];

/** A page in small: its rail, a message, an answer's lines and the composer, in the scheme shown. */
function Miniature({ look }: { readonly look: Look }) {
	const { canvas, swatch } = look;
	return (
		<span
			aria-hidden
			className={styles.miniature}
			style={
				{
					...both("canvas", canvas),
					...both("rail", swatch.rail),
					...both("message", swatch.message),
					...both("accent", swatch.accent),
				} as CSSProperties
			}
		>
			<span className={styles.rail} />
			<span className={styles.message} />
			<span className={styles.answer} />
			<span className={styles.composer} />
		</span>
	);
}

/** `colors` as the two custom properties the stylesheet picks from by the scheme (`light-dark()` takes no gradient). */
function both(name: string, { light, dark }: SchemeColors): Readonly<Record<string, string>> {
	return { [`--${name}-light`]: light, [`--${name}-dark`]: dark };
}
