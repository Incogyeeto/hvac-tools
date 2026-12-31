# Recovery Tank Calculator

A vanilla HTML/CSS/JavaScript, offline-first estimator for refrigerant recovery cylinder weights. Refrigerant properties are kept in `data/refrigerants.json` for easy review and field updates.

## Run locally

Serve this directory over HTTP (the app uses `fetch()` and a service worker, so opening `index.html` directly as a `file://` URL will not work). For example, with Python installed:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`. The app shell is cached on first load. While online, app files are fetched with cache revalidation and refresh the offline copy; when offline, the latest cached files are used.

On supported browsers, install the app from the browser's install or add-to-home-screen menu. On iOS, use Safari's **Add to Home Screen** action. The included HVAC snowflake icon is provided in PNG sizes for installed app icons and as SVG for browser tabs.

## Deploy to GitHub Pages

The `Deploy to GitHub Pages` workflow publishes the repository root whenever changes are pushed to `main`, or when run manually from the Actions tab. In the repository's Pages settings, set the build and deployment source to **GitHub Actions**. App, manifest, data, and service-worker references are relative to the app directory, so the project also works from a GitHub Pages subpath. Load it online once to install the offline cache.

The service worker uses network-first caching, bypasses the browser HTTP cache for freshness checks, and removes its older versioned caches on activation. Bump `CACHE_NAME` in `sw.js` when changing the cache format or shell list.

## Refrigerant data and safety

SG values are provided in the starter data and should be updated only after verification against current, authoritative documentation; include the source and date in each entry. The calculator will not compute limits without SG data. Do not exceed the cylinder's service pressure rating; refer to the cylinder stamp. Always verify cylinder markings, refrigerant handling requirements, applicable regulations, and actual field conditions. This tool is informational and is not a substitute for professional judgment or manufacturer instructions.

## License

Licensed under GPL-3.0; see [`LICENSE`](./LICENSE).
