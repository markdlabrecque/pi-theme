# Building a theme

One plugin, three themes, one switcher. The switcher, the preference and everything at the top level are the
foundation's. Each theme is a folder under `themes/`, owned by one agent.

## What you own

| Theme | Folder | Mockup |
| --- | --- | --- |
| Airglow | `themes/airglow/` | `concepts/aurora.html` |
| Overprint | `themes/overprint/` | `concepts/editorial.html` |
| Night Shift | `themes/night-shift/` | `concepts/t3.html` |

Your folder is yours alone: add any files you like. Three names in it are fixed, because the foundation imports them:

- `about.ts`: name, canvas colour and swatch, light and dark. No React and no page imports; the server reads it too.
- `index.tsx`: exports `airglowTheme`, `overprintTheme` or `nightShiftTheme`, a `ThemeModule` (`theme.ts`).
- `<id>.css`: imported by `index.tsx`. Add more `.css` or `.module.css` files as you need.

## Rules

1. Edit nothing outside your folder: not the shared files, not another theme's. If you need a change in one, message
   `switcher` with what and why.
2. Don't install, apply or restart anything in Mark's running Pi. Only `switcher` does, at integration. Preview with
   `npm run shot` (below).
3. Don't run `npm install`, and don't commit. `switcher` commits.
4. No request leaves the page: no web fonts, images or scripts by URL. Use the fonts Pi ships, system fonts, inline SVG
   in JSX, or an image file in your folder: `url("./halftone.svg")` in CSS. The bundler refuses `data:` URLs in CSS.
5. Pi default must stay exactly as it is. Every CSS rule hangs on your theme's attribute; every component goes through
   `components` or `entries`. Do nothing at a module's top level but define things.
6. Never fake data. A mockup element that needs data or an extension point Pi doesn't have gets an honest approximation
   from real data, or is dropped. Report which, and why.
7. It works on desktop and phone, in light and dark, with the keyboard, and under `prefers-reduced-motion`.
8. Never change Pi Roam's own code.

## CSS

`<html>` carries `data-theme-style="<id>"` while your theme is on. Write the attribute twice, so you win over the
brand's tokens and the built-in plugins' modules, whose stylesheets may load after yours:

```css
:root[data-theme-style="airglow"][data-theme-style] {
	--semantic-color-background-canvas: light-dark(#eef4fb, #0c1523);
}
:root[data-theme-style="airglow"][data-theme-style] [data-composer-field] { … }
```

- **Light and dark.** Use `light-dark(light, dark)` for colours: it follows the person's System, Light or Dark. It takes
  colours only. For a gradient, put `light-dark()` on each stop, or on custom properties the gradient reads.
- **Start with the tokens.** Most of Pi is drawn from `--semantic-color-*`, `--semantic-dimension-radius-*`,
  `--semantic-font-family-*`. The full list is `node_modules/@earendil-works/design-tokens/dist/pi/tokens.css`. Watch
  `border-width-focus-*` and the `focus-*` colours: focus has to stay visible.
- **Hooks for the rest** are `data-*` attributes, such as `[data-coding-rail]`, `[data-coding-row]`, `[data-title-bar]`,
  `[data-transcript-user]`, `[data-transcript-answer]`, `[data-composer-field]`, `[data-pane-tabs]`. Print the ones on a
  screen with `--eval` (below). Built-in class names contain a hash that changes with a release. If nothing else reaches
  an element, use `[class*="side-navigation-module_link"]`, and say so in your report.
- **Never `x:has(y) > *`,** nor any rule with `:has()` on an element above a last part without a tag, class or
  attribute, such as `> :first-child` or `> :has(h1)`. In Chromium one such rule restyles the whole page at each typed
  letter, also while its theme is off. Ask on the styled element itself: `x > :has(~ y)`. The same goes for
  `::selection` on every element: set it on the root, `&::selection`. `test/restyle.test.ts` finds both.
- `.module.css` files work for your own components (`import styles from "./x.module.css"`).
- The page's CSP blocks `<style>` elements and `style="…"` in markup strings. React's `style` prop works.

## Components

Any component token (`docs/ui-extension-points.md` in Pi Roam's folder lists them) can be replaced while your theme is
on:

```tsx
import { TranscriptDock, type TranscriptDockProps, WorkingMark } from "@earendil-works/pi-roam/v1/web/transcript";
import { type ThemeModule, themed, type WithBuiltIn } from "../../theme.ts";

function Dock({ BuiltIn, ...props }: WithBuiltIn<TranscriptDockProps>) {
	return <div className={styles.horizon}><BuiltIn {...props} /></div>;
}

export const airglowTheme: ThemeModule = {
	about: airglow,
	tones: 3,
	components: [themed(TranscriptDock, Dock), themed(WorkingMark, Comet)],
};
```

- **`BuiltIn` is always there**, for every token: Pi's own component with the token's props. Prefer wrapping it over
  drawing the part again; it keeps the menus, drags, keys, labels and phone behaviour. If you do redraw a part, keep all
  of that.
- `TitleBarView`, `AnswerFoot`, `ComposerFooterView` and `CodingScreenTitle` have a `BuiltIn` of their own in their
  props. Call theirs with every prop, `BuiltIn` included: `<BuiltIn {...props} BuiltIn={BuiltIn} />`.
- A token you don't name draws as Pi draws it. Themes never collide: only the active one is in the registry.
- **Never call `self.contribute(Components, …)`** and never pass `replaces`. `active.ts` does that for all three.
- A wrapper element can break a parent's layout or a `>` selector. `display: contents` often helps.

Tokens the mockups need: `RailView`, `RailRowView`, `RailFootView`, `CodingScreenTitle`, `SessionStripView`
(`/v1/web/coding`); `TitleBarView`, `PersonInitial` (`/v1/web/chrome`); `PaneTabBar`, `PaneTab` (`/v1/web/layout`);
`TranscriptDock`, `TranscriptColumn`, `Transcript`, `WorkingMark`, `AnswerFoot`, `ComposerFooterView`
(`/v1/web/transcript`); `SessionMark` (`/v1/web/sessions`).

## Registries

Entries that show only while your theme is on:

```tsx
entries: [adds(CodingRailSections, [{ slot: "body", part: "pi-theme.night-shift-sky", order: 1, component: Skyline }])],
```

Any registry that takes a list works: `CodingRailSections`, `SessionParts`, `ComposerParts`, and so on. Start your
`part` with `pi-theme.<theme>-`. Avoid a key Pi's own plugins already fill (`ToolCards` for `bash`, `CodingRailRows` for
sessions): every page would report a conflict.

A theme with texts of its own makes a catalog (`themePlugin.messages({ … }, "<theme>")`) and names its `translations` in
its module, or every language but English is lost.

`Hold` is a component mounted once for the page's life while your theme is on. Use it to follow live data and put it on
`<html>` as `data-pi-theme-…` for your CSS. Clean it up on unmount.

## A colour per project

Set `tones` to how many looks you have. A project gets one by its id, the same on every device. Two projects can share
one.

- `<html data-theme-tone="0…tones-1">` is the look of the project shown. It is absent on Home and wherever no project
  shows, so give your CSS a default.
- In your own rail row, `rowTone(row, tones)` (`project.ts`) gives the row's. Put it on your element and hang the
  same custom properties on both.
- Elsewhere: `useShownProject()`, `toneOf(project, tones)`.

A project may have a colour of its own, one of the twelve in `colors.ts` (`ProjectColorKind`). It takes the look's place,
so give your CSS both:

- `<html data-theme-color="teal">` stands in place of `data-theme-tone`, with the colour's hex for a light page and for a
  dark one in `--project-light` and `--project-dark`. Make your shades of them: `light-dark(oklch(from
  var(--project-light) 0.7 c h), oklch(from var(--project-dark) 0.8 c h))`.
- In your own rail row, `useRowColor(row)` gives the row's, and `{...colored(color)}` (`project-color.ts`) puts the same
  attribute and properties on your element. Without a colour it adds nothing.

## Check it

```sh
npx tsc -p .                                    # types, all themes; only errors in your folder are yours
npx biome check --write themes/<id>             # format and lint, your folder only
npm test                                        # the switcher's tests, and that no theme leaves anything behind
npm run leaks -- --style <id>                   # the old code is let go of when the plugin is applied again
```

## See it

```sh
npm run shot -- --style airglow
npm run shot -- --style airglow --scheme dark --size desktop --screen main --out shots/airglow/try
```

This starts a separate Pi in a temporary folder, with three projects and real sessions driven by a scripted model, and
saves PNGs from headless Chromium. It takes about 7 seconds, never touches Mark's Pi, and several can run at once. The
other two themes are left bare in it, so their unfinished code can't break your page. Read the PNGs with your `read`
tool.

| Option | Values (default: all, or as said) |
| --- | --- |
| `--style` | `default`, `airglow`, `overprint`, `night-shift` (default: `default`) |
| `--scheme` | `dark,light` |
| `--size` | `desktop,phone` (1440 by 900, 390 by 844) |
| `--screen` | `main` (long answer, a run going), `pane` (the same with Changes open), `done`, `running` (another project), `unread`, `project`, `start`, `home`, `settings`, `color` (a project's dots), `color-settings` (needs `--color`). Default: all but `unread`, `project` and the last two |
| `--color` | the projects' own colours in turn, tidewatch, field-notes, nix-setup: `teal,orange` (default: none) |
| `--out` | a folder (default `shots/<style>`, ignored by git) |
| `--eval` | JavaScript run in the page just before each picture, its result printed; repeatable |
| `--serve` | keeps the Pi running afterwards and prints its address and sign-in |

`--eval` also reaches a state or inspects the page. End one that changes the page with a wait:

```sh
# scroll the transcript to its top
--eval 'document.querySelector("[data-transcript-scroller]").scrollTo(0, 0)'
# press something, then let it settle
--eval '(async () => { document.querySelector("[data-coding-rail-open]").click(); await new Promise((r) => setTimeout(r, 800)); })()'
# every data attribute on the screen
--eval '[...new Set([...document.querySelectorAll("*")].flatMap((e) => e.getAttributeNames()).filter((n) => n.startsWith("data-")))].sort()'
```

Page errors are printed at the end. There should be none.

## Your report

When you are done, tell `main`: what you built, what you approximated or dropped from the mockup and why, any selector
that depends on a hashed class, and the screenshots you checked (desktop and phone, light and dark).
