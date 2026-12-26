import type { ThemeAbout } from "../../about.ts";

/** Night Shift: a black, quiet page lit by one sky per project. */
export const nightShift: ThemeAbout = {
	id: "night-shift",
	name: "Night Shift",
	canvas: { light: "#fdfdfd", dark: "#000000" },
	swatch: {
		rail: {
			light: "linear-gradient(180deg, #d5dcff, #dcd3fb 40%, #ffc6cf 70%, #ffd3a3)",
			dark: "linear-gradient(180deg, #080d2b, #2b2c86 40%, #c2477f 72%, #ffa066)",
		},
		message: {
			light: "linear-gradient(105deg, #e6e5ff, #ffe2e4)",
			dark: "linear-gradient(105deg, #2c2b7c, #7a2b63)",
		},
		accent: { light: "#b23d74", dark: "#ffa27f" },
	},
};
