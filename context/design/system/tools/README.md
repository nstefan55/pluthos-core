# Tools

The scripts that generated the token files and the logo assets. Run them again after changing a value.

| Script | Does | Needs |
|---|---|---|
| `build_tokens.py` | Writes `tokens.json`, `theme.ts` and `tokens.css` from the values at the top of the file. Stops if a colour pair fails contrast or the chart palette fails its colour-vision checks. | Python 3.9+ |
| `build_logo.py` | Writes every file under `assets/logo`, `assets/app-icons` and `assets/social` from the Manrope font file. | Python 3.9+, `pip install fonttools uharfbuzz`, `rsvg-convert` (librsvg), ImageMagick, and the Inter font installed for the social images |
| `logo.py` | The logo geometry: the o's size, ring weight, dot and opening. Imported by `build_logo.py`. | — |

Run from the `01 System Design` folder:

```
python3 tools/build_tokens.py tokens
python3 tools/build_logo.py assets/fonts/Manrope-Variable.ttf assets
```

`preview/system-design-overview.png` is a one-off render and is not rebuilt by these scripts.
