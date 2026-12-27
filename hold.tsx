// What the theme in effect mounts for the page's life: the shown project's colour or look on
// `<html>`, and its own hold.

import { usePreference } from "@earendil-works/pi-roam/v1/web/preferences";
import { ProjectOnRoot, useShownProject } from "./project.ts";
import { ThemeStyle } from "./style.ts";
import type { ThemeModule } from "./theme.ts";
import { THEMES } from "./themes/index.ts";

/** The page's hold: nothing under Pi's own look. */
export function ThemeHold() {
	const [style] = usePreference(ThemeStyle);
	const theme = THEMES.find(({ about }) => about.id === style);
	return theme === undefined ? null : <ActiveThemeHold key={theme.about.id} theme={theme} />;
}

/** The hold of a theme in effect. */
function ActiveThemeHold({ theme }: { readonly theme: ThemeModule }) {
	const project = useShownProject();
	const { Hold, tones = 0 } = theme;
	return (
		<>
			{project === undefined || tones === 0 ? null : <ProjectOnRoot project={project} tones={tones} />}
			{Hold === undefined ? null : <Hold />}
		</>
	);
}
