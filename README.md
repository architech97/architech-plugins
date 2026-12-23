<!-- architech-readme-brand -->
<p align="center"><a href="https://architechdesign.in/"><img src=".github/architech-brand/architech-blueprint.png" alt="ArchiTECH Design" width="146"></a><br><a href="https://architechdesign.in/">architechdesign.in</a></p>
<!-- /architech-readme-brand -->

# ArchiTECH Automation · Plugins website

The public catalogue for ArchiTECH's BIM productivity software: the Revit add-ins in the Arch Folio,
Arch Forge and Arch Sentinel suites, the three suite homes, the Point Cloud On/Off toggle, ArchiTECH I3D,
ArchiTECH Assistant and MCP connectors for Revit, Rhino, SketchUp, AutoCAD and Blender. The live counts are
published at `stats.json`, with a `definitions` object for each number. `products` is the whole catalogue.
`revitTools`, `suiteHomes`, `utilities`, `desktopApps` and `connectors` are the five groups that add up to it.
`productsWithDialogs` and `galleryPages` count products that have a dialog picture. `browserDemos` counts the
three browser demos (I3D, the Assistant and the Revit MCP Connector). `demos` is the old name for `galleryPages`.
Each Revit add-in is shown through its real dialogs. The AutoCAD, Blender, Rhino and SketchUp connectors do not
have dialog pictures yet; their pages say so, and the coverage page names them.

<!-- architech-docs-motion:v1 -->
<p align="center"><img src=".github/architech-brand/readme-motion.svg" width="840" alt="BIM plugin catalogue. Browse the tools and see how their interfaces are documented. Browse, Inspect, Develop."></p>

Browse the tools and see how their interfaces are documented.

<details>
<summary><b>Explore this project</b></summary>

**Browse → Inspect → Develop**

- [What is in this repository](#what-is-in-this-repository)
- [Updating the dialog pictures](#updating-the-dialog-pictures)
- [Develop](#develop)

</details>
<!-- /architech-docs-motion:v1 -->

The primary site is [architechdesign.in/automation/](https://architechdesign.in/automation/).
The [GitHub Pages preview](https://architech97.github.io/architech-plugins/) remains available for existing links and is marked `noindex`.

## What is in this repository

Website code and public product information only:

- product copy taken from each plugin's own ribbon tooltip and long description;
- real dialog pictures: Revit and desktop screenshots, and renders of each product's own window classes with sample data
  (project names and file paths are sample values). There are no recreated or simulated dialogs.

It contains **no plugin source code, licensing logic, credentials or client data**. The site never runs Revit,
opens a model or calls any service.

## Stack

Vite + React + TypeScript, static output for GitHub Pages. No backend.

| Path | Purpose |
|---|---|
| `src/data/` | The catalogue: `tools.generated.json` (generated from the plugin sources), `problems.ts`, `extras.ts` (I3D, MCP, Assistant), `suites.ts`, `catalog.ts` |
| `src/data/dialogs.generated.json` | The dialog mapping: every picture shown per product, generated from the dialog inventory by `scripts/build-dialogs.py` |
| `src/components/DialogGallery.tsx` | The stepper: a tab per dialog state, Dark/Light where a light image exists, 1:1 zoom view |
| `src/pages/` | Home, catalogue, product, dialog library (`/demos`), coverage, connect |
| `public/dialogs/` | The dialog images (WebP; `-720` copies for small screens and thumbnails) |
| `public/media/` | Product captures, the hero drawings and brand media |

## Updating the dialog pictures

```bash
python scripts/build-dialogs.py <folder with dialog_inventory.csv, rendered/, clean/, clean_additional/>
```

The script copies the WebP files named in the inventory into `public/dialogs/` (names unchanged), writes the 720px copies and
regenerates `src/data/dialogs.generated.json` and `src/data/hero.generated.json`. Captions, counts and the coverage page are all
derived from that file; nothing is typed per component. It needs Python with Pillow.

## Ready for later

The data layer and routing are set up for a backend to be added without restructuring: product data is typed
(`src/data/types.ts`), each product has a `status`, and the pricing and inquiry pages are the places where
payments, licensing, accounts and a customer dashboard will connect. Inquiries currently open the visitor's
own email app; nothing is sent or stored by the site.

## Develop

```bash
npm install
npm run dev
npm run build   # type-check, build, then prerender each page and its Open Graph image
```

After a product, name or tagline change, run `node scripts/export-site-meta.mjs` before the build.
The build checks that `src/data/counts.generated.json` still matches the catalogue.

Pushing to `main` deploys the preview through `.github/workflows/deploy.yml`.
The build emits static entry points for direct product and dialog links. The unified site's
workflow builds the commit pinned in [architech-design](https://github.com/architech97/architech-design)
with `BASE=/automation/` and publishes both divisions in one GitHub Pages deployment.

## Update the ArchiTECH Platform section

The apps, programs, versions, descriptions and logos come from the Platform itself:

1. Put a clip of each new program in `public/media/suite/clips/<key>.mp4` (1280 x 800) with `<key>-poster.webp`. A program without one shows its logo.
2. `python scripts/build-platform.py "<Platform folder>"`
3. `node scripts/export-site-meta.mjs`, then build.
