// A project's monogram: two letters on its sky.

/** How many skies there are (`night-shift.css`): dusk, midnight, dawn, small hours. */
export const TONES = 4;

/** Two letters for `name`: its first two words', else its first two. */
export function initials(name: string): string {
	const parts = name.split(/[^\p{L}\p{N}]+/u).filter((part) => part !== "");
	const letters =
		parts.length > 1 ? parts.slice(0, 2).map((part) => Array.from(part)[0]!) : Array.from(parts[0] ?? "");
	return letters.slice(0, 2).join("").toUpperCase();
}
