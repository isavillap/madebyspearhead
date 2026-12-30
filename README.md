# madebyspearhead

The Spearhead website. Plain HTML, CSS and JavaScript, with no build step and nothing to install.

## Files

| File | What it holds |
|---|---|
| `index.html` | The whole site: home page, case study pages, styles and most of the script |
| `ascii.js` | The 3D fish and client models, drawn in glowing points and ASCII |
| `photos.js` | Project photos for the home page, embedded as data |
| `case-photos.js` | Photos for the case studies, loaded after the home page |
| `FONT-LICENSE.txt` | Licence for the display font, based on Reality Hyper. Keep it with the site |

three.js r128 loads from cdnjs. If it can't load, the 3D parts are skipped and the rest still works.

## Run it locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Edit it

- **Page text:** search for it in `index.html`.
- **Projects on the home page:** the `JOBS` list in `index.html`.
- **Case studies:** the `CASES` list in `index.html`. Each one has its own address, such as `#citycharge`.
- **Contact email:** appears in the contact section and in the copy button's script. Change both.
