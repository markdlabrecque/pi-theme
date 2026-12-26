// The person's theme style: the preference, and the copy of it this browser keeps so a page draws it from its first
// frame. Shared by the server and the page, so no React here.

import { oneOf } from "@earendil-works/pi-roam/v1";
import { themePlugin } from "./plugin.ts";

/** The themes this plugin brings, by their folder in `themes/`. */
export type ThemeId = "airglow" | "overprint" | "night-shift";

/** What a person picks: Pi's own look, or a theme. */
export type StyleValue = "default" | ThemeId;

/** The person's theme style. System, Light or Dark stays the chrome's own preference beside it. */
export const ThemeStyle = themePlugin.preference<StyleValue>("style", {
	version: 1,
	schema: oneOf("default", "airglow", "overprint", "night-shift"),
	default: "default",
});

/** Where this browser keeps the style it last saw (`localStorage`, shared by every plugin of the origin). */
export const REMEMBERED_STYLE = themePlugin.id("remembered-style");

/** The attribute on `<html>` naming the theme in effect; absent under Pi's own look. Every theme's CSS hangs on it. */
export const STYLE_ATTRIBUTE = "data-theme-style";
