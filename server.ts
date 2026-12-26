// The server's part: the preference, and the head script that draws the theme from the first frame.

import { defineFacet } from "@earendil-works/pi-roam/v1";
import { PageHeadScripts } from "@earendil-works/pi-roam/v1/server";
import { Preferences } from "@earendil-works/pi-roam/v1/server/preferences";
import { STYLE_HEAD_SCRIPT } from "./head.ts";
import { ThemeStyle } from "./style.ts";

export default defineFacet((_host, self) => {
	self.contribute(Preferences, [ThemeStyle]);
	self.contribute(PageHeadScripts, { source: STYLE_HEAD_SCRIPT, when: "always" });
});
