# CIY: Chicken It Yourself

A static site for choosing a chicken coop, seeing it in 3D, and getting the shopping list, cut list, cost and steps to build it.

- [Product requirements](docs/PRD.md)
- [Style guide](docs/STYLE-GUIDE.md): how the site looks, with live examples on `/style/`
- [Quote service](docs/QUOTE-SERVICE.md): what the form sends, and how to turn it on
- [Reference take-off](docs/REFERENCE-TAKEOFF.md): the expected numbers, which the tests read directly

**Status:** M0 to M4 are built: all eight coops, with or without an add-on run, can be designed in 3D and printed as a plan. The Farmhouse has build steps; the others don't yet. The designs are unbuilt and have not had a structural review. Don't build from them yet.

## Develop

Needs Node 22.23.4 or newer.

```sh
npm install
npm run dev     # http://localhost:4321/chicken-it-yourself/
npm run check   # formatting, types, tests and build
npm run e2e     # browser tests; run `npm run build` first
```

## Where things are

| Path                              | What                                                                                                                                                                                              |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/engine/`                     | Turns a design into parts, cuts, boards and cost. No browser code                                                                                                                                 |
| `src/engine/layout/`              | Every part of each coop. `walls.ts`, `roof.ts`, `openings.ts`, `base.ts` and `run.ts` are shared by most of them, and `peaked.ts`, `steep.ts` and `nestbox.ts` by the newer ones with steep roofs |
| `src/engine/catalog/prices.ts`    | The price book. Update prices and `PRICES_CHECKED` together                                                                                                                                       |
| `src/components/configurator/`    | The design page: options, cost and flock size                                                                                                                                                     |
| `src/components/plan/`            | The printable plan: shopping list, cut list and cutting diagrams                                                                                                                                  |
| `src/components/quote/`           | The quote form                                                                                                                                                                                    |
| `src/components/viewer/`          | The 3D view, drawn from the engine's parts                                                                                                                                                        |
| `src/site.config.ts`              | Site address, service area and other settings                                                                                                                                                     |
| `tests/fixtures/seed-prices.json` | Frozen prices for the tests. Leave alone when prices change                                                                                                                                       |

## Deploy

Pushing to `main` runs the checks and publishes to GitHub Pages. In the repository settings, Pages must use "GitHub Actions" as its source.
