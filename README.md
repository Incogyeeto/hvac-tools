# Recovery Tank Calculator

A vanilla HTML/CSS/JavaScript, offline-first estimator for refrigerant recovery cylinder weights. Refrigerant properties are kept in `data/refrigerants.json` for easy review and field updates.

## Run locally

Serve this directory over HTTP (the app uses `fetch()` and a service worker, so opening `index.html` directly as a `file://` URL will not work). For example, with Python installed:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`. The app shell is cached on first load and is available offline afterward.

## Deploy to GitHub Pages

Commit these files to a repository, then enable GitHub Pages for the branch and directory containing `index.html` (for example, the repository root). All app references are relative so the app also works from a project-site subpath. Load it online once to install the offline cache.

## Refrigerant data and safety

SG and minimum cylinder service-pressure values are intentionally `null` in the starter data. Update them only after verification against current, authoritative documentation; include the source and date in each entry. The calculator will not compute limits without SG data. Always verify cylinder markings, refrigerant handling requirements, applicable regulations, and actual field conditions. This tool is informational and is not a substitute for professional judgment or manufacturer instructions.

## License

Licensed under GPL-3.0; see [`LICENSE`](./LICENSE).
