# CIY: Chicken It Yourself

A static site for choosing a chicken coop, seeing it in 3D, and getting the shopping list, cut list, cost and steps to build it.

- [Product requirements](docs/PRD.md)
- [Reference take-off](docs/REFERENCE-TAKEOFF.md): the expected numbers, which the tests read directly

**Status:** M0 (project setup), M1 (engine for the Cottage without a run) and M2 (3D view of it) are built. The designs are unbuilt and have not had a structural review. Don't build from them yet.

## Develop

Needs Node 22.23.4 or newer.

```sh
npm install
npm run dev     # http://localhost:4321/chicken-it-yourself/
npm run check   # formatting, types, tests and build
npm run e2e     # browser tests; run `npm run build` first
```

## Where things are

| Path                              | What                                                              |
| --------------------------------- | ----------------------------------------------------------------- |
| `src/engine/`                     | Turns a design into parts, cuts, boards and cost. No browser code |
| `src/engine/layout/cottage.ts`    | Every part of the Cottage, with its size and position             |
| `src/engine/catalog/prices.ts`    | The price book. Update prices and `PRICES_CHECKED` together       |
| `src/components/viewer/`          | The 3D view, drawn from the engine's parts                        |
| `src/site.config.ts`              | Site address, service area and other settings                     |
| `tests/fixtures/seed-prices.json` | Frozen prices for the tests. Leave alone when prices change       |

## Deploy

Pushing to `main` runs the checks and publishes to GitHub Pages. In the repository settings, Pages must use "GitHub Actions" as its source.
