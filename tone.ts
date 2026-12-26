// A project's look, by its id alone (`project.ts` says how a theme uses it). Apart from the page's modules, so it runs anywhere.

import type { WorkspaceId } from "@earendil-works/pi-roam/v1";

/** The look of `project`, from 0 to `tones - 1`. */
export function toneOf(project: WorkspaceId, tones: number): number {
	// FNV-1a: ids made one after the other differ in few characters, and still spread.
	let hash = 0x811c9dc5;
	for (let i = 0; i < project.length; i++) hash = Math.imul(hash ^ project.charCodeAt(i), 0x01000193);
	return ((hash ^ (hash >>> 15)) >>> 0) % tones;
}
