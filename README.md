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
projects can share one.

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
