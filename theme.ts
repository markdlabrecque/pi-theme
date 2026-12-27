// The contract a theme fills in (`themes/<id>/index.tsx`): the components it draws in place of Pi's, and the entries it
// adds to registries. All of it is in effect only while the theme is the person's style; under Pi's own look, or for a
// token no theme names, the page draws exactly what it drew without this plugin (`active.ts`).

import type { Registry, Translation } from "@earendil-works/pi-roam/v1";
import type { ComponentToken } from "@earendil-works/pi-roam/v1/web/kit";
import type { ComponentType } from "react";
import type { ThemeAbout } from "./about.ts";

/**
 * What a theme's component gets: the token's own props, and `BuiltIn`, what the page would draw without the theme. A
 * token whose props carry a `BuiltIn` already (`TitleBarView`, `AnswerFoot`, `ComposerFooterView`, `CodingScreenTitle`)
 * keeps its own.
 */
export type WithBuiltIn<Props> = Props extends { readonly BuiltIn: unknown }
	? Props
	: Props & { readonly BuiltIn: ComponentType<Props> };

/** One token and the theme's component for it, its props' type erased (`themed` checked them). */
export type ThemedComponent = {
	readonly token: ComponentToken<never>;
	readonly component: ComponentType<never>;
};

/** A theme's `component` for `token`: `themed(WorkingMark, Comet)`. */
export function themed<Props extends object>(
	token: ComponentToken<Props>,
	component: ComponentType<WithBuiltIn<Props>>,
): ThemedComponent {
	// The component's props are its token's by this function's type; the list keeps them erased.
	return { token, component } as unknown as ThemedComponent;
}

/** A theme's entries for one registry that takes lists, their type erased (`adds` checked them). */
export type ThemeEntries = {
	readonly registry: Registry<readonly never[], unknown>;
	readonly entries: readonly never[];
};

/** A theme's `entries` in `registry`: `adds(CodingRailSections, [{ slot: "body", … }])`. */
export function adds<Entry>(
	registry: Registry<readonly Entry[], unknown>,
	entries: readonly NoInfer<Entry>[],
): ThemeEntries {
	// The entries' type is the registry's by this function's type; the list keeps it erased.
	return { registry, entries } as unknown as ThemeEntries;
}

/** A theme (see the file's head). Its CSS is imported by its module. */
export type ThemeModule = {
	readonly about: ThemeAbout;
	/** How many looks its projects are given in turn (`project.ts`); left out: none, every project looks alike. */
	readonly tones?: number;
	/** The components it draws in place of Pi's, one per token. */
	readonly components?: readonly ThemedComponent[];
	/** What it adds to registries. Never a registry whose entries are keyed by what Pi's own plugins contribute already. */
	readonly entries?: readonly ThemeEntries[];
	/** Its own texts in every language: `catalog.translations` of each catalog it makes. */
	readonly translations?: readonly Translation[];
	/** Mounted once for the page's life while the theme is in effect: live data for its CSS, set on `<html>`. */
	readonly Hold?: ComponentType;
};
