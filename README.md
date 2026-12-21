# New Obour Numbered Map

A static Leaflet viewer for `New_Obour_numbered_map_modified.tif`. A web-ready
PNG generated from the source raster is placed at the GeoTIFF's WGS84 bounds,
so the site does not need a map server or a build step.

The layer selector includes OpenStreetMap streets and an Esri hybrid satellite
view with imagery, place labels, and boundaries.

## Preview locally

The page must be served over HTTP because browsers do not allow `fetch()` from a
`file://` URL.

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Publish with GitHub Pages

1. Create a GitHub repository and push these files to its `main` branch.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **GitHub Actions** as the source.
4. Open the **Actions** tab and wait for “Deploy to GitHub Pages” to finish.

The map will be available at:

```text
https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/
```

Every later push to `main` deploys the updated site automatically.

## Install on a phone

The site is a Progressive Web App and must be opened from its HTTPS GitHub Pages
URL before installation.

- **Android/Chrome:** use the browser menu's **Install app** option.
- **iPhone/iPad/Safari:** use **Share → Add to Home Screen**.

The viewer shell and numbered raster are cached for offline use. Live street and
satellite basemap tiles still require an internet connection unless the device
has already cached them.

## Phone map tools

- Tap **◎** to request the phone's current GPS location and zoom to it. Location
  access requires HTTPS and the browser will ask for permission.
- Tap the **ruler** to start the same metric measurement tool used by the
  UnderCover project. Tap points to trace a route, then double-tap the final
  point to finish. Tap the ruler again to leave measurement mode.
- Right-click the map, or long-press it on a phone, to open a menu that copies
  the selected location as `latitude, longitude`.
