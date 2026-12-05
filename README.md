# klob standard // obsidian theme

Architectural light and dark theme for Obsidian following [klob // Standard Design](https://design.klob.io), paired with the `klob konami` companion micro-plugin.

## Included

- `klob standard` (`manifest.json`, `theme.css`, `OFL.txt`):
  - Light (`#fafaf8` / `#202020` / `#007500`) and dark (`#171717` / `#eeeeea` / `#00ff00`) palettes
  - Embedded Space Grotesk variable font (`300 700`) with `OFL.txt`
  - Sharp `0px` radii, `1px` hairline dividers, tight heading tracking, and `//` chrome separators
  - Style Settings toggles for Konami Mode, heading capitalization, empty-pane drafting grid, and `//` separators
- `klob konami` (`konami-plugin/`):
  - Global `Up Up Down Down Left Right Left Right B A` listener outside editable/interactive targets
  - `Escape` exit (defers to open modals, menus, and prompts), Command Palette toggle, and status bar toggle button

## Build & Verify

```bash
npm install
npm --prefix konami-plugin install
npm run build
npm run verify
```

## License

Space Grotesk is licensed under the SIL Open Font License 1.1 (`OFL.txt`).
