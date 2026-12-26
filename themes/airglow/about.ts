import type { ThemeAbout } from "../../about.ts";

/** Airglow: a night sky that glows while agents work. */
export const airglow: ThemeAbout = {
	id: "airglow",
	name: "Airglow",
	canvas: { light: "#eef4fb", dark: "#0c1523" },
	swatch: {
		rail: { light: "#dfe9f5", dark: "#111d2f" },
		message: {
			light: "linear-gradient(135deg, #ffe4dc, #fff0d4)",
			dark: "linear-gradient(120deg, #77343f, #74502c)",
		},
		// The first project's sky, as its horizon and its runs' bars draw it (`sky.css`).
		accent: {
			light: "linear-gradient(90deg, #4a9cf0, #36cf9f, #ffb340, #ff7a66)",
			dark: "linear-gradient(90deg, #5aa8f5, #63e6b8, #ffc065, #ff8272)",
		},
	},
};
