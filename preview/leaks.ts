// Whether a theme's code is let go of when the plugin is applied again (testing.md, "Hot swap"): `npm run leaks --
// --style airglow`. The probe signs in a person of its own, who picks nothing, so the copy under test has the theme as
// the preference's default.

import { readFile, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { BACKGROUND_CONTEXT as context } from "@earendil-works/pi-roam/v1";
import { hotSwapProbe } from "@earendil-works/pi-roam/v1/testing";
import { pluginCopy } from "./world.ts";

const { values } = parseArgs({
	options: { style: { type: "string", default: "default" }, lane: { type: "string", default: "idle" } },
});
const source = await readFile(fileURLToPath(new URL("../style.ts", import.meta.url)), "utf8");
const copy = await pluginCopy({ "style.ts": source.replace('\tdefault: "default",', `\tdefault: "${values.style}",`) });
try {
	const report = await hotSwapProbe({ lane: values.lane as "idle" | "together", plugins: [copy] }, context);
	console.log(report.text);
	process.exitCode = report.retained.length + report.applyFailures.length === 0 ? 0 : 1;
} finally {
	await rm(copy, { recursive: true, force: true });
}
