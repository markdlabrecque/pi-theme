// The theme in effect on the page: follows the person's style and, for a theme, contributes its components and entries
// and names it on `<html>`. For Pi's own look it contributes nothing, so the page is as it was without the plugin.
//
// `Components` takes one replacement of a token for all plugins, so the themes never contribute theirs themselves:
// this object holds the one list and changes it as a whole. A themed component gets `BuiltIn`, what the registry has
// for its token while this list is empty: read by emptying the list for a moment, within one synchronous step, so the
// page never draws it.

import { contribute, type FacetHost, type PiRoamPrincipal, type Registry } from "@earendil-works/pi-roam/v1";
import { MyPreferences, readPreferenceValue } from "@earendil-works/pi-roam/v1/preferences";
import { Components, componentOf } from "@earendil-works/pi-roam/v1/web";
import type { ComponentEntry } from "@earendil-works/pi-roam/v1/web/kit";
import { type ComponentType, createElement } from "react";
import { themePlugin } from "./plugin.ts";
import { rememberedStyle, rememberStyle } from "./remembered.ts";
import { type AppliedRoot, applyRoot } from "./root.ts";
import { type StyleValue, ThemeStyle } from "./style.ts";
import type { ThemedComponent, ThemeModule } from "./theme.ts";

/** Contributes the person's theme, one of `themes`, from `host`'s page facet. */
export function contributeActiveTheme(host: FacetHost<PiRoamPrincipal>, themes: readonly ThemeModule[]): void {
	contribute(host, themePlugin.id("active"), (self) => {
		const components = self.writable<readonly ComponentEntry[]>([]);
		self.contribute(Components, components);
		const added = registriesOf(themes).map((registry) => {
			const entries = self.writable<readonly never[]>([]);
			self.contribute(registry, entries);
			return { registry, entries };
		});
		const composed = self.registry(Components);
		const wrapped = new WrappedComponents();
		let theme = themeOf(themes, rememberedStyle());
		// The composition this object's own list last gave: any other one is another plugin's change.
		let mine: unknown;

		/** Puts `theme`'s components in the registry, over what it has without them. */
		const place = () => {
			const themed = theme?.components ?? [];
			if (themed.length > 0 || components.value.length > 0) {
				components.set([]);
				const plain = composed.value;
				components.set(themed.map((entry) => wrapped.over(entry, plain.get(entry.token.name)?.value.component)));
			}
			mine = composed.value;
		};

		const root = self.open<AppliedRoot>(
			async () => {
				place();
				for (const { registry, entries } of added) entries.set(entriesOf(theme, registry));
				return applyRoot(theme?.about);
			},
			// A reload's next object names the theme again: only the plugin going takes the name off.
			(applied, reason) => applied.close(reason.kind === "end"),
		);

		// Another plugin's component came, went or changed (an apply): what lies under the theme's is read again.
		self.on(composed, () => {
			if (composed.value !== mine) place();
		});

		self.onLive(async (ctx) => {
			const show = (style: StyleValue) => {
				rememberStyle(style);
				const next = themeOf(themes, style);
				if (next === theme) return;
				theme = next;
				place();
				for (const { registry, entries } of added) entries.set(entriesOf(theme, registry));
				root.value.show(theme?.about);
			};
			const preference = await ctx.get(MyPreferences, { key: ThemeStyle.name });
			const watch = await preference.current.watch(ctx);
			ctx.abortSignal?.throwIfAborted();
			watch.start(async (call) => {
				if (call.kind === "value") show(readPreferenceValue(ThemeStyle, call.value));
			});
			show(readPreferenceValue(ThemeStyle, watch.value));
			const end = await watch.closed;
			if (end.kind === "failed" || end.kind === "listener_error") throw end.error;
		});
	});
}

/** The theme `style` names; none for Pi's own look. */
function themeOf(themes: readonly ThemeModule[], style: StyleValue): ThemeModule | undefined {
	return themes.find(({ about }) => about.id === style);
}

/** Every registry a theme adds to, once each: an object contributes to a registry once. */
function registriesOf(themes: readonly ThemeModule[]): readonly Registry<readonly never[], unknown>[] {
	const byName = new Map(
		themes.flatMap(({ entries = [] }) => entries.map(({ registry }) => [registry.name, registry])),
	);
	return [...byName.values()];
}

/** What `theme` adds to `registry`. */
function entriesOf(theme: ThemeModule | undefined, registry: Registry<readonly never[], unknown>): readonly never[] {
	return (theme?.entries ?? [])
		.filter((added) => added.registry.name === registry.name)
		.flatMap(({ entries }) => entries);
}

/**
 * The themes' components with their `BuiltIn` filled in: the same one for the same two components, so reading the
 * registry again mounts nothing anew.
 */
class WrappedComponents {
	readonly #made = new WeakMap<ThemedComponent, { readonly builtIn: Plain; readonly entry: ComponentEntry }>();

	/** `themed` as the registry takes it, over `builtIn`, what its token draws without the theme. */
	over(themed: ThemedComponent, builtIn: ComponentType<never> | undefined): ComponentEntry {
		// The registry's component takes its token's props; both sides keep them erased.
		const plain = (builtIn ?? Nothing) as Plain;
		const made = this.#made.get(themed);
		if (made?.builtIn === plain) return made.entry;
		const Mine = themed.component as unknown as ComponentType<Erased>;
		const Themed: Plain = (props) => createElement(Mine, { BuiltIn: plain, ...props });
		const entry = componentOf(themed.token, Themed as ComponentType<never>, { replaces: true });
		this.#made.set(themed, { builtIn: plain, entry });
		return entry;
	}
}

/** A component whose props are erased. */
type Plain = ComponentType<Erased>;

/** Props whose type is erased. */
type Erased = Readonly<Record<string, unknown>>;

/** What a token draws while no plugin offers it. */
function Nothing(): null {
	return null;
}
