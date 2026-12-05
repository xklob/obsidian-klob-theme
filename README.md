# klob standard // obsidian theme

Architectural light and dark theme for Obsidian following [klob // Standard Design](https://design.klob.io), paired with the optional `klob konami` companion micro-plugin.

## Previews

![klob standard dark mode preview](./docs/preview-dark.png)

![klob standard light mode preview](./docs/preview-light.png)

## Included

- `klob standard` (`manifest.json`, `theme.css`, `OFL.txt`, `LICENSE`, `screenshot.png`):
  - Light (`#fafaf8` / `#202020` / `#007500`) and dark (`#171717` / `#eeeeea` / `#00ff00`) palettes
  - Paradigm green heading scale (`--inline-title-color`, `H1` through `H6`) and active chrome accents
  - Embedded Space Grotesk variable font (`300 700`) with `OFL.txt` (zero remote network calls)
  - Sharp `0px` radii, `1px` hairline dividers, tight heading tracking, and `//` chrome separators
  - Style Settings toggles for Konami Mode, heading capitalization, empty-pane drafting grid, and `//` separators
- `klob konami` (`konami-plugin/`):
  - Hidden `Up Up Down Down Left Right Left Right B A` listener outside editable/interactive targets
  - `Escape` or repeating the sequence exits (defers to open modals, menus, and prompts)

## Build & Verify

```bash
npm install
npm --prefix konami-plugin install
npm run build
npm run verify
```

## License

Theme and companion plugin source code are licensed under the MIT License (`LICENSE`).
Space Grotesk is licensed under the SIL Open Font License 1.1 (`OFL.txt`).
