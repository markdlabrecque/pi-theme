import type { ThemeAbout } from "../../about.ts";

/** Overprint: coral, blue and gold inks on paper. */
export const overprint: ThemeAbout = {
	id: "overprint",
	name: "Overprint",
	canvas: { light: "#ffffff", dark: "#170e1d" },
	swatch: {
		rail: {
			light: "linear-gradient(176deg, #ffce47, #ffbb33 52%, #ff9d45)",
			dark: "linear-gradient(176deg, #391645, #561a45 50%, #87293a)",
		},
		message: {
			light: "linear-gradient(100deg, #ff8468, #ffa455 62%, #ffc04a)",
			dark: "linear-gradient(100deg, #a93520, #b84a1b 62%, #a85c10)",
		},
		accent: { light: "#2a3bdb", dark: "#7080ff" },
	},
};
