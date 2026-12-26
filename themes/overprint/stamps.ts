// The projects' stamps: two discs of ink on a 22px square, one print per look (`tones`).

/** An ink, by its custom property's name (`--op-you`). */
type Ink = "you" | "pi" | "gold";

/** The first disc's left, top and size in pixels, the second's, then their inks. */
export type Stamp = readonly [number, number, number, number, number, number, Ink, Ink];

export const STAMPS: readonly Stamp[] = [
	[-4, -3, 18, 7, 6, 18, "you", "pi"],
	[3, -7, 16, 3, 11, 16, "pi", "gold"],
	[-6, 3, 16, 9, 3, 18, "gold", "you"],
	[8, -5, 18, -4, 7, 17, "pi", "you"],
	[-5, 7, 18, 7, -4, 18, "gold", "pi"],
	[2, 2, 18, 9, 9, 18, "you", "gold"],
];
