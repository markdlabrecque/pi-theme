// The plugin's texts people read. A theme's name is a proper name, the same in every language (`about.ts`).

import { themePlugin } from "./plugin.ts";

export const messages = themePlugin.messages({
	en: {
		style: "Style",
		styleLine: "Each style has a light and a dark version. Theme picks between them.",
		piDefault: "Pi default",
	},
	de: {
		style: "Stil",
		styleLine: "Jeder Stil hat eine helle und eine dunkle Version. Das Farbschema wählt zwischen ihnen.",
		piDefault: "Pi-Standard",
	},
});
