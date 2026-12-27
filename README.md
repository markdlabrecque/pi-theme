# Themes

Three themes for [Pi Roam](https://github.com/earendil-works/pi), each with a light and a dark version:

- **Airglow**: a night sky whose horizon glows while agents work.
- **Overprint**: coral, blue and gold inks on paper.
- **Night Shift**: a black, quiet page lit by one sky per project.

## Pick one

Open your settings, choose **Preferences**, and pick a **Style** under Appearance. It is saved for you alone and
changes every page you have open. **Theme** (System, Light or Dark) stays where it was and picks the style's light or
dark version. **Pi default** is Pi's own look, unchanged.

Airglow, Overprint and Night Shift give each project a look of its own, chosen from a small set by the project's id. Two
projects can share one, until you give one a color.

## Color a project

Open a project's menu in the sidebar (⋯ or a right click), choose **Project color**, and pick one of twelve dots. The
color shows on the project's icon in every style, Pi default too, and drives its accents: Airglow's sky and planet,
Overprint's stamp, Night Shift's sky and monogram. Everyone in the project sees it; its Editors can change it.
**Default** gives the project its usual icon and look again.

The first pick adds a **Project color** to the project's Settings, where the same dots are; + New here adds one too. The
projects inside take the color until they have their own: their own **Default** stops it there. One set in Global
colors every project without its own.

## Install

```sh
pi-roam plugin install git:github.com/markdlabrecque/pi-theme
```

## Develop

[CONTRACT.md](CONTRACT.md) says how a theme is built and previewed.

```sh
npm install --ignore-scripts
npm run format
npm run check
npm test
npm run shot -- --style airglow
```

## License

[MIT](LICENSE)
