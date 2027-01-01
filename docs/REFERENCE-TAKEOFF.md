# Reference take-off

Companion to [PRD.md](PRD.md). These are the expected engine outputs for the default configuration of each launch model, and the source for the golden tests in PRD section 13.

- Calculated from the rules in PRD sections 6 to 8, using the seed prices in PRD section 9. **No unit has been built from these tables yet.** Treat them as a consistent paper design to test against, then correct both the rules and these tables after the first physical build.
- **Revised in M2** after modeling the Cottage in 3D. Back wall studs on Bantam, Cottage and Homestead are 7/8" longer, so the rafters sit on a full seat at the back instead of one edge.
- **Revised in M4** after modeling the runs and the other three coops. [What changed and why](#9-what-m4-corrected) is at the end.
- **Little barn added** in January 2027, in place of Homestead. [How it works](#12-how-the-little-barn-works) is below. Notes here about Homestead are kept as history.
- **Hinges and latches revised** in January 2027. Doors and gates have 6 in T-hinges and two 4 in barrel bolts, each with a spring clip. Two doors that close on each other have two more bolts inside. Nest box lids keep small hinges and two toggle latches.
- **Reframed before M5** after comparing the design with a coop someone built. [What changed and why](#13-framing-review) is at the end. Where it differs from an earlier note, it wins.
- **Roof edges revised** so the roofing hangs past the boards, with metal trim, and the PVC roof was dropped. [How rain is kept out](#17-how-rain-is-kept-out) is at the end. Where it differs from an earlier note, it wins.
- Lengths are finished cut lengths, long point to long point, rounded down to 1/16". "Qty" is per coop.
- **Farmhouse added** after M4, the first of a new set of designs. [How it works](#16-how-the-farmhouse-works) is at the end.
- **Garden cottage added**, the second of the new designs. [How it works](#20-how-the-garden-cottage-works) is at the end.
- **Modern added**, the third of the new designs. [How it works](#22-how-the-modern-works) is at the end.
- **A-frame added**, the fourth of the new designs. It comes only with a metal roof. [How it works](#24-how-the-a-frame-works) is at the end.
- **Saltbox and Loft added** in January 2027, in place of Cottage and Bantam. [How they work](#10-how-the-saltbox-and-the-loft-work) is below. Notes here about Cottage and Bantam are kept as history.
- **Porch coop added** in January 2027, in place of Breezeway. [How it works](#29-how-the-porch-coop-works) is at the end. Notes here about Breezeway are kept as history.
- **A long window and a vent** can be added to Garden cottage. [How they work](#27-garden-cottages-long-window-and-vent) is at the end.
- Default configuration: slanted metal roof (gable on Farmhouse, Garden cottage, A-frame, Saltbox, Loft and Porch coop, barn on Little barn), vinyl floor, 18x23 sliding windows (3 on Saltbox, 2 on Farmhouse and Modern, 1 on Loft) or 12x18 ones (5 on Garden cottage, 3 on Porch coop, 4 on Little barn) and none to choose on A-frame, no add-on run.
- Dollar figures are the materials subtotal only: before contingency, sales tax, delivery and labor.
- "HC feet" is linear feet of 48"-wide hardware cloth needed before rounding up to rolls.
- Sheet-cut nest box parts and the ramp board come from the 15/32 plywood. They are laid out on sheets with the roof sheathing and the sheets are counted (PRD section 8.3), so they are not itemized as cuts here.

## 1. Totals by configuration

| Configuration | Metal | Shingle | Metal, bare floor | Lumber, trim and siding pieces | HC feet |
|---|---:|---:|---:|---:|---:|
| Farmhouse | 1518.30 | 1514.21 | 1455.30 | 143 | 3.5 |
| Farmhouse + matching 4x4 run | 1990.10 | 1917.98 | 1927.10 | 180 | 43.8 |
| Farmhouse + matching 4x6 run | 2186.90 | 2107.78 | 2123.90 | 193 | 58.3 |
| Farmhouse + matching 4x8 run | 2236.45 | 2161.30 | 2173.45 | 196 | 60.8 |
| Garden cottage | 2316.19 | 2234.07 | 2197.69 | 178 | 5.5 |
| Garden cottage + matching 8 ft run | 3083.94 | 2991.70 | 2965.44 | 230 | 64.3 |
| Garden cottage + matching 12 ft run | 3401.79 | 3225.52 | 3283.29 | 248 | 80.2 |
| Garden cottage + matching 16 ft run | 3629.59 | 3463.26 | 3511.09 | 266 | 96.1 |
| Garden cottage + long window and vent | 2412.39 | 2330.27 | 2293.89 | 195 | 6.0 |
| Modern | 2007.46 | 2022.74 | 1899.46 | 144 | 4.0 |
| Modern + matching 8 ft run | 2712.66 | 2687.48 | 2604.66 | 188 | 67.5 |
| Modern + matching 12 ft run | 2953.16 | 2897.75 | 2845.16 | 202 | 86.6 |
| Modern + matching 16 ft run | 3202.46 | 3133.82 | 3094.46 | 218 | 105.6 |
| A-frame | 1626.64 | – | 1551.64 | 123 | 2.8 |
| Saltbox | 1724.25 | 1697.16 | 1646.25 | 182 | 4.5 |
| Saltbox + attached 8x8 run | 2194.85 | 2167.76 | 2116.85 | 227 | 79.2 |
| Saltbox + detached 8x8 run | 2217.45 | 2190.36 | 2139.45 | 232 | 84.5 |
| Loft | 1791.47 | 1756.75 | 1743.47 | 175 | 43.2 |
| Porch coop | 2820.55 | 2717.37 | 2702.05 | 219 | 5.0 |
| Porch coop + matching 8 ft run | 3607.35 | 3446.08 | 3488.85 | 271 | 72.8 |
| Porch coop + matching 12 ft run | 3883.20 | 3671.90 | 3764.70 | 291 | 91.7 |
| Porch coop + matching 16 ft run | 4206.00 | 4005.64 | 4087.50 | 307 | 110.6 |
| Little barn | 2790.57 | 2690.39 | 2652.57 | 255 | 5.5 |
| Little barn + matching 8 ft run | 3749.72 | 3573.42 | 3611.72 | 322 | 67.7 |
| Little barn + matching 12 ft run | 4193.67 | 3942.31 | 4055.67 | 348 | 83.6 |
| Little barn + matching 16 ft run | 4461.67 | 4208.25 | 4323.67 | 370 | 99.5 |

Cheapest valid Saltbox (shingle roof, no windows, bare floor): $1401.96 alone, $1872.56 with the attached 8x8 run.

## 2. Shopping list, all configurations (metal roof)

| SKU | Farmhouse | Farmhouse + matching 4x4 run | Farmhouse + matching 4x6 run | Farmhouse + matching 4x8 run | Garden cottage | Garden cottage + matching 8 ft run | Garden cottage + matching 12 ft run | Garden cottage + matching 16 ft run | Garden cottage + long window and vent | Modern | Modern + matching 8 ft run | Modern + matching 12 ft run | Modern + matching 16 ft run | A-frame | Saltbox | Saltbox + attached 8x8 run | Saltbox + detached 8x8 run | Loft | Porch coop | Porch coop + matching 8 ft run | Porch coop + matching 12 ft run | Porch coop + matching 16 ft run | Little barn | Little barn + matching 8 ft run | Little barn + matching 12 ft run | Little barn + matching 16 ft run |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `SPF-2x3x8` | 2 | 2 | 2 | 2 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 11 | 2 | 2 | 2 | 2 | 4 | 4 | 4 | 4 | 8 | 8 | 8 | 8 |
| `SPF-2x4x8` | 28 | 32 | 33 | 33 | 44 | 52 | 56 | 60 | 47 | 42 | 46 | 48 | 50 | 16 | 29 | 29 | 29 | 24 | 54 | 62 | 66 | 70 | 49 | 56 | 59 | 62 |
| `SPF-2x4x10` |  |  |  | 1 |  |  |  |  |  |  |  |  |  |  |  |  |  | 1 |  |  |  |  |  |  |  |  |
| `SPF-2x6x8` |  |  |  |  |  |  | 2 |  |  |  |  |  |  | 1 |  |  |  |  | 1 | 2 | 4 | 2 |  |  | 6 |  |
| `SPF-2x6x10` |  |  |  |  | 1 | 2 | 1 | 3 | 1 |  |  |  |  |  | 1 | 1 | 1 |  | 1 | 1 |  | 2 | 3 | 6 | 3 | 9 |
| `PT-2x4x8` | 6 | 22 | 30 | 30 | 8 | 34 | 43 | 50 | 8 | 7 | 35 | 44 | 51 | 14 | 11 | 39 | 43 | 20 | 19 | 48 | 57 | 64 | 8 | 37 | 46 | 53 |
| `PT-4x4x8` | 2 | 2 | 2 | 2 | 3 | 3 | 4 | 4 | 3 | 3 | 3 | 3 | 3 | 2 | 3 | 3 | 3 | 2 | 11 | 11 | 11 | 11 | 3 | 3 | 5 | 5 |
| `PT-4x4x10` |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 1 | 1 |  |  | 1 | 1 |
| `PINE-1x4x8` | 17 | 18 | 19 | 19 | 24 | 25 | 27 | 28 | 24 | 20 | 22 | 23 | 24 | 8 | 20 | 20 | 20 | 16 | 28 | 30 | 30 | 32 | 29 | 31 | 32 | 33 |
| `PINE-1x2x8` | 3 | 3 | 3 | 3 | 4 | 4 | 4 | 4 | 5 | 4 | 4 | 4 | 4 | 2 | 3 | 3 | 3 | 2 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| `T111-19/32` | 5 | 5 | 5 | 5 | 8 | 8 | 8 | 8 | 8 | 7 | 7 | 7 | 7 | 3 | 5 | 5 | 5 | 4 | 10 | 10 | 10 | 10 | 9 | 9 | 9 | 9 |
| `PLY-23/32` | 1 | 1 | 1 | 1 | 2 | 2 | 2 | 2 | 2 | 1.5 | 1.5 | 1.5 | 1.5 | 1.5 | 1 | 1 | 1 | 0.5 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| `CDX-15/32` | 3 | 4 | 5 | 5 | 4 | 7 | 8 | 10 | 4 | 4 | 6 | 7 | 8 | 5 | 3 | 3 | 3 | 4 | 6 | 8 | 9 | 11 | 7 | 11 | 13 | 15 |
| `HC-24x10` | 1 |  |  |  | 2 |  |  |  | 2 | 1 |  |  |  | 1 | 1 |  |  |  | 1 |  |  |  | 2 |  |  |  |
| `HC-48x25` |  |  | 1 | 1 |  | 1 |  |  |  |  | 1 |  | 1 |  |  |  |  |  |  | 1 |  | 1 |  | 1 |  |  |
| `HC-48x50` |  | 1 | 1 | 1 |  | 1 |  |  |  |  | 1 |  |  |  |  |  |  | 1 |  | 1 |  |  |  | 1 |  |  |
| `HC-48x100` |  |  |  |  |  |  | 1 | 1 |  |  |  | 1 | 1 |  |  | 1 | 1 |  |  |  | 1 | 1 |  |  | 1 | 1 |
| `UNDERLAY` | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| `DRIP-10` | 2 | 3 | 3 | 4 | 2 | 4 | 5 | 6 | 2 | 1 | 2 | 3 | 3 | 2 | 2 | 2 | 2 | 2 | 3 | 5 | 6 | 7 | 2 | 4 | 5 | 6 |
| `ZFLASH-10` |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 2 | 2 | 2 | 2 | 3 | 3 | 3 | 3 |
| `METAL-26x10` | 3 | 5 | 5 | 6 | 6 | 10 | 12 | 14 | 6 |  |  |  |  |  | 4 | 4 | 4 |  | 8 | 12 | 14 | 16 | 8 | 13 | 16 | 18 |
| `METAL-26x8` |  |  |  |  |  |  |  |  |  | 6 | 10 | 12 | 14 | 7 |  |  |  | 6 |  |  |  |  |  |  |  |  |
| `RIDGECAP-10` | 1 | 2 | 2 | 2 | 1 | 2 | 3 | 3 | 1 |  |  |  |  | 1 | 1 | 1 | 1 | 1 | 2 | 3 | 3 | 3 | 1 | 2 | 3 | 3 |
| `SIDETRIM-10` | 2 | 2 | 2 | 2 | 3 | 3 | 3 | 3 | 3 | 2 | 2 | 2 | 2 | 4 | 2 | 2 | 2 | 2 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| `HIGHCAP-10` |  |  |  |  |  |  |  |  |  | 1 | 2 | 3 | 3 |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `BENDTRIM-10` |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 2 | 4 | 5 | 6 |
| `EPDM-5x5` |  |  |  |  |  |  |  |  |  |  |  |  |  | 1 |  |  |  |  |  |  |  |  |  |  |  |  |
| `RIDGECLOSURE` | 4 | 4 | 6 | 6 | 4 | 6 | 8 | 10 | 4 | 2 | 4 | 4 | 6 | 2 | 4 | 4 | 4 | 4 | 6 | 8 | 10 | 10 | 8 | 12 | 16 | 18 |
| `BUTYL` | 1 | 2 | 2 | 2 | 2 | 2 | 3 | 3 | 2 | 1 | 2 | 2 | 2 | 2 | 1 | 1 | 1 | 2 | 2 | 3 | 3 | 3 | 3 | 4 | 4 | 5 |
| `WIN-12x18` |  |  |  |  | 5 | 5 | 5 | 5 | 5 |  |  |  |  |  |  |  |  |  | 3 | 3 | 3 | 3 | 4 | 4 | 4 | 4 |
| `WIN-18x23` | 2 | 2 | 2 | 2 |  |  |  |  |  | 2 | 2 | 2 | 2 |  | 3 | 3 | 3 | 1 |  |  |  |  |  |  |  |  |
| `WIN-10x35` |  |  |  |  |  |  |  |  | 1 | 1 | 1 | 1 | 1 |  |  |  |  |  | 1 | 1 | 1 | 1 |  |  |  |  |
| `ACRYLIC-18x24` |  |  |  |  |  |  |  |  |  |  |  |  |  | 1 |  |  |  | 1 |  |  |  |  |  |  |  |  |
| `VENT-12x12` |  |  |  |  |  |  |  |  | 1 |  |  |  |  | 1 |  |  |  | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| `STRUT-PR` |  |  |  |  |  |  |  |  |  |  |  |  |  | 1 |  |  |  |  |  |  |  |  |  |  |  |  |
| `WEATHERSTRIP` |  |  |  |  |  |  |  |  |  |  |  |  |  | 1 |  |  |  |  |  |  |  |  |  |  |  |  |
| `VINYL-SF` | 30 | 30 | 30 | 30 | 67 | 67 | 67 | 67 | 67 | 60 | 60 | 60 | 60 | 38 | 40 | 40 | 40 | 20 | 67 | 67 | 67 | 67 | 80 | 80 | 80 | 80 |
| `VINYL-ADH` | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| `SCREW-3` | 1 | 2 | 2 | 2 | 2 | 3 | 3 | 3 | 2 | 2 | 3 | 3 | 3 | 1 | 1 | 2 | 2 | 2 | 2 | 3 | 3 | 3 | 2 | 3 | 3 | 3 |
| `SCREW-158` | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| `SCREW-HC` | 1 | 1 | 2 | 2 | 1 | 2 | 2 | 2 | 1 | 1 | 2 | 2 | 3 | 1 | 1 | 2 | 2 | 1 | 1 | 2 | 2 | 3 | 1 | 2 | 2 | 2 |
| `ROOF-FAST` | 1 | 2 | 2 | 2 | 2 | 3 | 4 | 4 | 2 | 2 | 2 | 3 | 3 | 2 | 1 | 1 | 1 | 2 | 2 | 3 | 4 | 5 | 2 | 4 | 5 | 5 |
| `TIE` | 8 | 14 | 16 | 18 | 10 | 18 | 22 | 26 | 10 | 10 | 18 | 22 | 26 | 8 | 10 | 10 | 10 | 10 | 14 | 22 | 26 | 30 | 20 | 36 | 44 | 52 |
| `HINGE-PR` | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 3 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 2 | 2 | 2 | 2 |
| `LATCH` | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 4 | 4 | 4 | 4 |
| `THINGE` | 2 | 4 | 4 | 4 | 3 | 5 | 5 | 5 | 3 | 3 | 5 | 5 | 5 |  | 4 | 6 | 6 | 4 | 3 | 5 | 5 | 5 | 6 | 8 | 8 | 8 |
| `BOLT` | 2 | 4 | 4 | 4 | 2 | 4 | 4 | 4 | 2 | 2 | 4 | 4 | 4 | 2 | 4 | 6 | 6 | 4 | 2 | 4 | 4 | 4 | 4 | 6 | 6 | 6 |
| `CLIP` | 2 | 4 | 4 | 4 | 2 | 4 | 4 | 4 | 2 | 2 | 4 | 4 | 4 | 2 | 2 | 4 | 4 | 4 | 2 | 4 | 4 | 4 | 2 | 4 | 4 | 4 |
| `AUTODOOR` | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| `RUBBER-FT` | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 3 | 3 | 3 | 3 | 3 | 4 | 4 | 4 | 4 | 8 | 8 | 8 | 8 |
| `CAULK` | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| `STAIN-GAL` | 1 | 1 | 1 | 1 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 1 | 1 | 1 | 1 | 1 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| `PAVER` | 6 | 10 | 12 | 12 | 9 | 15 | 18 | 20 | 9 | 9 | 15 | 17 | 19 | 8 | 6 | 13 | 14 | 8 | 15 | 21 | 24 | 26 | 9 | 15 | 20 | 22 |
| `ANCHOR` | 4 | 6 | 6 | 6 | 4 | 6 | 8 | 8 | 4 | 4 | 6 | 8 | 8 | 4 | 4 | 6 | 6 | 6 | 6 | 8 | 10 | 10 | 4 | 6 | 8 | 8 |

Loft needs half a sheet of 23/32 plywood. Bill it as 0.5 in the shop packet and round up to 1 for a homeowner shopping list. The totals above use 0.5.

## 3. Shopping list changes by roof material (relative to metal)

| Model | Shingle |
|---|---|
| Farmhouse | `DRIP-10` +1, `SIDETRIM-10` -2, `RIDGECLOSURE` -4, `BUTYL` -1, `METAL-26x10` -3, `RIDGECAP-10` -1, `STARTER` +1, `SHINGLE-BDL` +3 |
| Garden cottage | `DRIP-10` +3, `SIDETRIM-10` -3, `RIDGECLOSURE` -4, `BUTYL` -2, `METAL-26x10` -6, `RIDGECAP-10` -1, `ROOF-FAST` -1, `STARTER` +1, `SHINGLE-BDL` +4 |
| Garden cottage + long window and vent | `DRIP-10` +3, `SIDETRIM-10` -3, `RIDGECLOSURE` -4, `BUTYL` -2, `METAL-26x10` -6, `RIDGECAP-10` -1, `ROOF-FAST` -1, `STARTER` +1, `SHINGLE-BDL` +4 |
| Modern | `DRIP-10` +2, `SIDETRIM-10` -2, `RIDGECLOSURE` -2, `BUTYL` -1, `METAL-26x8` -6, `ROOF-FAST` -1, `STARTER` +1, `SHINGLE-BDL` +4 |
| Saltbox | `DRIP-10` +2, `SIDETRIM-10` -2, `RIDGECLOSURE` -4, `BUTYL` -1, `METAL-26x10` -4, `RIDGECAP-10` -1, `STARTER` +1, `SHINGLE-BDL` +3 |
| Loft | `DRIP-10` +2, `SIDETRIM-10` -2, `RIDGECLOSURE` -4, `BUTYL` -2, `METAL-26x8` -6, `RIDGECAP-10` -1, `ROOF-FAST` -1, `STARTER` +1, `SHINGLE-BDL` +4 |
| Porch coop | `DRIP-10` +2, `SIDETRIM-10` -3, `RIDGECLOSURE` -6, `BUTYL` -2, `METAL-26x10` -8, `RIDGECAP-10` -2, `ROOF-FAST` -1, `STARTER` +1, `SHINGLE-BDL` +6 |
| Little barn | `DRIP-10` +3, `SIDETRIM-10` -3, `RIDGECLOSURE` -8, `BUTYL` -3, `METAL-26x10` -8, `RIDGECAP-10` -1, `ROOF-FAST` -1, `STARTER` +1, `SHINGLE-BDL` +6 |

## 4. Saltbox cut list

| Part | Material | Length | Qty | Note |
|---|---|---:|---:|---|
| Deck rim | `PT-2x4` | 96" | 2 |  |
| Deck joist | `PT-2x4` | 45" | 5 |  |
| Leg | `PT-4x4` | 35-1/4" | 6 |  |
| Base rail | `PT-2x4` | 96" | 2 |  |
| Base tie | `PT-2x4` | 45" | 3 |  |
| Leg brace | `PT-2x4` | 24" | 8 | 45° both ends |
| Front plate | `SPF-2x4` | 96" | 2 |  |
| Front stud | `SPF-2x4` | 48" | 4 |  |
| Back plate | `SPF-2x4` | 96" | 2 |  |
| Back stud | `SPF-2x4` | 37-1/2" | 5 |  |
| Door jack | `SPF-2x4` | 44-1/2" | 2 |  |
| Door header | `SPF-2x4` | 46-1/2" | 2 |  |
| Door curb | `SPF-2x4` | 43-1/2" | 1 |  |
| Access door batten | `SPF-2x4` | 20-1/4" | 4 | cleats on cut-out siding |
| Door trim | `PINE-1x4` | 45" | 1 |  |
| Barn door stile | `PINE-1x4` | 42-1/2" | 4 |  |
| Barn door rail | `PINE-1x4` | 16" | 2 |  |
| Barn door brace | `PINE-1x4` | 38-15/16" | 1 | corner to corner |
| Barn door short brace | `PINE-1x4` | 18-5/8" | 2 | cut to meet the long brace |
| Barn door rail | `PINE-1x4` | 15" | 2 |  |
| Barn door brace | `PINE-1x4` | 38-1/2" | 1 | corner to corner |
| Barn door short brace | `PINE-1x4` | 18-1/2" | 2 | cut to meet the long brace |
| End plate | `SPF-2x4` | 41" | 3 |  |
| End stud | `SPF-2x4` | 37-1/2" | 2 |  |
| Side stud | `SPF-2x4` | 37-1/2" | 2 |  |
| Ridge post | `SPF-2x4` | 20-7/16" | 2 |  |
| Nest jack | `SPF-2x4` | 18" | 2 |  |
| Nest header | `SPF-2x4` | 33-7/16" | 2 |  |
| Nest sill | `SPF-2x4` | 30-7/16" | 1 |  |
| Nest lip | `PINE-1x4` | 30-7/16" | 1 |  |
| Nest frame rail | `SPF-2x3` | 30-7/16" | 2 |  |
| Nest frame arm | `SPF-2x3` | 11" | 2 |  |
| Nest cleat | `SPF-2x3` | 8-3/4" | 2 |  |
| Nest box end pair | `T111-19/32` | 23-3/4" | 1 | top slopes from 12 in to 8 in above the nest floor |
| Nest box front | `T111-19/32` | 19-1/2" | 1 |  |
| Nest hinge board | `PINE-1x4` | 31-5/8" | 1 |  |
| Nest box trim | `PINE-1x4` | 19-1/2" | 2 |  |
| Nest box trim | `PINE-1x4` | 24-5/8" | 2 |  |
| End cripple | `SPF-2x4` | 16" | 1 |  |
| End header | `SPF-2x4` | 41" | 2 |  |
| End stud, under the header | `SPF-2x4` | 35-1/2" | 3 |  |
| Window block | `SPF-2x4` | 21-3/4" | 4 |  |
| Window side | `SPF-2x4` | 23-1/4" | 6 |  |
| Window trim | `PINE-1x2` | 24-1/2" | 4 |  |
| Window trim | `PINE-1x2` | 21-7/16" | 4 |  |
| Window block | `SPF-2x4` | 23-1/4" | 2 |  |
| Window trim | `PINE-1x2` | 22-1/2" | 2 |  |
| Flower box board | `PINE-1x4` | 20" | 4 |  |
| Flower box board | `PINE-1x4` | 3-1/2" | 4 |  |
| Flower box board | `PINE-1x4` | 18-1/2" | 2 |  |
| Pop door block | `SPF-2x4` | 13-1/4" | 2 |  |
| Ramp cleat | `PINE-1x4` | 12" | 6 | ramp board from nest-box plywood |
| Front siding | `T111-19/32` | 55-1/4" | 2 |  |
| Back siding | `T111-19/32` | 44-3/4" | 2 |  |
| End siding | `T111-19/32` | 70-11/16" | 2 | 58-1/2 at the front edge and 48 at the back, notched for the ridge board |
| Corner trim | `PINE-1x4` | 53-1/8" | 2 |  |
| Corner trim | `PINE-1x4` | 57-1/2" | 2 |  |
| Corner trim | `PINE-1x4` | 42-5/8" | 2 |  |
| Corner trim | `PINE-1x4` | 47" | 2 |  |
| Skirt board | `PINE-1x4` | 91-11/16" | 2 |  |
| Skirt board | `PINE-1x4` | 42-3/16" | 1 |  |
| Skirt board | `PINE-1x4` | 5-1/4" | 2 |  |
| Roost | `SPF-2x4` | 89" | 1 | broad face up |
| Roost cleat | `SPF-2x4` | 16-1/4" | 2 |  |
| Rafter | `SPF-2x4` | 26-9/16" | 5 | 37° at the ridge |
| Fly rafter | `SPF-2x4` | 26-9/16" | 2 | 37° at the ridge |
| Rake board | `PINE-1x4` | 27-1/2" | 2 | 37° at the ridge |
| Rafter | `SPF-2x4` | 46-1/16" | 5 | 37° at the ridge |
| Fly rafter | `SPF-2x4` | 46-1/16" | 2 | 37° at the ridge |
| Rake board | `PINE-1x4` | 47" | 2 | 37° at the ridge |
| Ridge board | `SPF-2x6` | 106-1/2" | 1 |  |
| Fascia | `PINE-1x4` | 78" | 2 |  |
| Fascia | `PINE-1x4` | 30" | 2 |  |

Offcut share by stock: `PT-2x4` 11%, `PT-4x4` 26%, `SPF-2x4` 5%, `PINE-1x4` 7%, `SPF-2x3` 47%, `T111-19/32` 20%, `PINE-1x2` 20%, `SPF-2x6` 11%.

## 5. Loft cut list

| Part | Material | Length | Qty | Note |
|---|---|---:|---:|---|
| Leg | `PT-4x4` | 30" | 4 |  |
| Leg brace | `PT-2x4` | 16" | 8 | 45° both ends |
| Deck rim | `PT-2x4` | 48" | 2 |  |
| Deck joist | `PT-2x4` | 45" | 3 |  |
| Base rail | `PT-2x4` | 48" | 2 |  |
| Base tie | `PT-2x4` | 45" | 2 |  |
| Side plate | `SPF-2x4` | 48" | 3 |  |
| Window wall stud | `SPF-2x4` | 37" | 4 |  |
| Side header | `SPF-2x4` | 48" | 2 |  |
| Window block | `SPF-2x4` | 21-1/2" | 2 |  |
| Window side | `SPF-2x4` | 23-1/4" | 2 |  |
| Window trim | `PINE-1x2` | 24-1/2" | 2 |  |
| Window trim | `PINE-1x2` | 22-1/2" | 2 |  |
| Side stud | `SPF-2x4` | 39" | 4 |  |
| Nest jack | `SPF-2x4` | 18" | 2 |  |
| Nest header | `SPF-2x4` | 33-7/16" | 2 |  |
| Nest sill | `SPF-2x4` | 30-7/16" | 1 |  |
| Nest lip | `PINE-1x4` | 30-7/16" | 1 |  |
| Nest frame rail | `SPF-2x3` | 30-7/16" | 2 |  |
| Nest frame arm | `SPF-2x3` | 11" | 2 |  |
| Nest cleat | `SPF-2x3` | 8-3/4" | 2 |  |
| Nest box end pair | `T111-19/32` | 23-3/4" | 1 | top slopes from 12 in to 8 in above the nest floor |
| Nest box front | `T111-19/32` | 19-1/2" | 1 |  |
| Nest hinge board | `PINE-1x4` | 31-5/8" | 1 |  |
| Nest box trim | `PINE-1x4` | 19-1/2" | 2 |  |
| Nest box trim | `PINE-1x4` | 24-5/8" | 2 |  |
| Side cripple | `SPF-2x4` | 17-1/2" | 1 |  |
| Front plate | `SPF-2x4` | 41" | 1 |  |
| Front stud | `SPF-2x4` | 37" | 4 |  |
| Door header | `SPF-2x4` | 41" | 2 |  |
| Door curb | `SPF-2x4` | 26" | 1 |  |
| Access door batten | `SPF-2x3` | 24-1/2" | 2 |  |
| Barn door stile | `PINE-1x4` | 35" | 2 |  |
| Barn door rail | `PINE-1x4` | 20-1/2" | 2 |  |
| Barn door brace | `PINE-1x4` | 34-11/16" | 1 | corner to corner |
| Barn door short brace | `PINE-1x4` | 16-1/16" | 2 | cut to meet the long brace |
| Door trim | `PINE-1x4` | 40" | 2 |  |
| Door trim | `PINE-1x4` | 34-1/2" | 1 |  |
| Back plate | `SPF-2x4` | 41" | 2 |  |
| Back stud | `SPF-2x4` | 39" | 3 |  |
| Pop door block | `SPF-2x4` | 18-1/4" | 2 |  |
| Ramp cleat | `PINE-1x4` | 12" | 5 | ramp board from nest-box plywood |
| Peak stud | `SPF-2x4` | 16-1/2" | 4 | 45° top |
| Peak crosspiece | `SPF-2x4` | 12" | 4 |  |
| Ridge post | `SPF-2x4` | 6-11/16" | 2 |  |
| Window trim | `PINE-1x2` | 13-1/2" | 2 |  |
| Window trim | `PINE-1x2` | 16-1/2" | 2 |  |
| Side siding | `T111-19/32` | 46-1/4" | 2 |  |
| End siding | `T111-19/32` | 72-15/16" | 2 | comes to a point, notched for the ridge board |
| Corner trim | `PINE-1x4` | 48-1/4" | 4 |  |
| Corner trim | `PINE-1x4` | 43-3/8" | 4 |  |
| Skirt board | `PINE-1x4` | 43-11/16" | 2 |  |
| Skirt board | `PINE-1x4` | 42-3/16" | 1 |  |
| Skirt board | `PINE-1x4` | 5-1/4" | 2 |  |
| Roost | `SPF-2x4` | 41" | 1 | broad face up |
| Roost cleat | `SPF-2x4` | 13" | 1 |  |
| Roost cleat | `SPF-2x4` | 21-1/4" | 1 |  |
| Rafter | `SPF-2x4` | 44-7/16" | 10 | 45° at the ridge |
| Fly rafter | `SPF-2x4` | 44-7/16" | 4 | 45° at the ridge |
| Ceiling tie | `SPF-2x4` | 47" | 2 |  |
| Ridge board | `SPF-2x4` | 106-1/2" | 1 |  |
| Fascia | `PINE-1x4` | 77-1/4" | 2 |  |
| Fascia | `PINE-1x4` | 30-3/4" | 2 |  |
| Rake board | `PINE-1x4` | 45-1/2" | 4 | 45° at the ridge |
| Run side rail | `PT-2x4` | 46-5/8" | 4 |  |
| Run side upright | `PT-2x4` | 68-3/16" | 4 |  |
| Run side mid rail | `PT-2x4` | 43-5/8" | 2 |  |
| Run top plate | `PT-2x4` | 46-5/8" | 2 |  |
| Run end rail | `PT-2x4` | 41" | 1 |  |
| Run end upright | `PT-2x4` | 67-11/16" | 2 |  |
| Run end header | `PT-2x4` | 41" | 1 |  |
| Ridge post | `PT-2x4` | 23-3/16" | 1 |  |
| Gate stile | `PT-2x4` | 67-3/16" | 2 |  |
| Gate rail | `PT-2x4` | 30-1/2" | 2 |  |
| Gate brace | `PT-2x4` | 67-1/2" | 1 | corner to corner |

Offcut share by stock: `PT-4x4` 37%, `PT-2x4` 12%, `SPF-2x4` 3%, `PINE-1x2` 19%, `PINE-1x4` 8%, `SPF-2x3` 22%, `T111-19/32` 27%.

## 6. Porch coop cut list

| Part | Material | Length | Qty | Note |
|---|---|---:|---:|---|
| Skid | `PT-4x4` | 96" | 3 |  |
| Deck rim | `PT-2x4` | 96" | 2 |  |
| Deck joist | `PT-2x4` | 77" | 5 |  |
| Deck block | `PT-2x4` | 21-3/4" | 2 |  |
| Deck block | `PT-2x4` | 22-1/2" | 2 |  |
| Side plate | `SPF-2x4` | 96" | 4 |  |
| Side stud | `SPF-2x4` | 74" | 9 |  |
| Nest jack | `SPF-2x4` | 18" | 2 |  |
| Nest header | `SPF-2x4` | 48-15/16" | 2 |  |
| Nest sill | `SPF-2x4` | 45-15/16" | 1 |  |
| Long window header | `SPF-2x4` | 48-15/16" | 2 |  |
| Long window jack | `SPF-2x4` | 49" | 2 |  |
| Long window sill | `SPF-2x4` | 45-15/16" | 1 |  |
| Long window cripple | `SPF-2x4` | 37-1/4" | 1 |  |
| Long window side | `SPF-2x4` | 10-1/4" | 2 |  |
| Window trim | `PINE-1x2` | 11-1/2" | 2 |  |
| Window trim | `PINE-1x2` | 39-1/2" | 2 |  |
| Nest lip | `PINE-1x4` | 45-15/16" | 1 |  |
| Nest frame rail | `SPF-2x3` | 45-15/16" | 2 |  |
| Nest frame arm | `SPF-2x3` | 11" | 2 |  |
| Nest cleat | `SPF-2x3` | 8-3/4" | 2 |  |
| Nest box end pair | `T111-19/32` | 23-3/4" | 1 | top slopes from 12 in to 8 in above the nest floor |
| Nest box front | `T111-19/32` | 19-1/2" | 1 |  |
| Nest hinge board | `PINE-1x4` | 47-1/8" | 1 |  |
| Nest box trim | `PINE-1x4` | 19-1/2" | 2 |  |
| Nest box trim | `PINE-1x4` | 40-1/8" | 2 |  |
| Front bottom plate | `SPF-2x4` | 22-1/4" | 2 |  |
| End top plate | `SPF-2x4` | 73" | 2 |  |
| Back bottom plate | `SPF-2x4` | 73" | 1 |  |
| End stud | `SPF-2x4` | 74" | 8 |  |
| Door stud | `SPF-2x4` | 74" | 2 |  |
| Door jack | `SPF-2x4` | 70-1/2" | 2 |  |
| Door header | `SPF-2x4` | 31-1/2" | 2 |  |
| Gable stud | `SPF-2x4` | 11-7/16" | 4 | 37° top |
| Ridge post | `SPF-2x4` | 27-3/16" | 1 |  |
| Ridge post | `SPF-2x4` | 4-3/16" | 1 |  |
| Vent jack | `SPF-2x4` | 19-1/2" | 2 |  |
| Vent header | `SPF-2x4` | 15" | 2 |  |
| Vent sill | `SPF-2x4` | 12" | 1 |  |
| Window block | `SPF-2x4` | 17-3/4" | 4 |  |
| Window block | `SPF-2x4` | 22-1/2" | 2 |  |
| Window side | `SPF-2x4` | 18-1/4" | 6 |  |
| Window trim | `PINE-1x2` | 19-1/2" | 6 |  |
| Window trim | `PINE-1x2` | 16-1/2" | 6 |  |
| Pop door block | `SPF-2x4` | 21-3/4" | 2 |  |
| Ramp cleat | `PINE-1x4` | 12" | 2 | ramp board from nest-box plywood |
| Door stile | `SPF-2x3` | 71-1/2" | 2 |  |
| Door rail | `SPF-2x3` | 23" | 3 |  |
| Barn door stile | `PINE-1x4` | 73-1/2" | 2 |  |
| Barn door rail | `PINE-1x4` | 23" | 3 |  |
| Barn door brace | `PINE-1x4` | 35-1/16" | 1 | corner to corner |
| Barn door short brace | `PINE-1x4` | 16" | 2 | cut to meet the long brace |
| Door trim | `PINE-1x4` | 73-1/2" | 2 |  |
| Door trim | `PINE-1x4` | 37" | 1 |  |
| Side siding | `T111-19/32` | 81-1/4" | 4 |  |
| Front siding, middle | `T111-19/32` | 81-1/4" | 1 |  |
| Front siding sides | `T111-19/32` | 81-1/4" | 1 | both from one sheet |
| Back siding, middle | `T111-19/32` | 81-1/4" | 1 |  |
| Back siding sides | `T111-19/32` | 81-1/4" | 1 | both from one sheet |
| Peak siding | `T111-19/32` | 32-11/16" | 2 | comes to a point, notched for the ridge board |
| Peak siding corners | `T111-19/32` | 18-5/8" | 1 | all four from one piece; the tops slope |
| Band board | `PINE-1x4` | 75-11/16" | 2 |  |
| Corner trim | `PINE-1x4` | 83-1/4" | 4 |  |
| Corner trim | `PINE-1x4` | 79-1/8" | 4 |  |
| Skirt board | `PINE-1x4` | 75-11/16" | 2 |  |
| Skirt board | `PINE-1x4` | 90-3/16" | 1 |  |
| Skirt board | `PINE-1x4` | 21-1/2" | 2 |  |
| Roost | `SPF-2x4` | 73" | 2 | broad face up |
| Roost cleat | `SPF-2x4` | 35" | 2 |  |
| Porch post | `PT-4x4` | 81-3/16" | 4 |  |
| Porch front beam | `PT-4x4` | 80" | 1 |  |
| Porch side beam | `PT-4x4` | 43-1/8" | 2 |  |
| Porch ridge post | `PT-4x4` | 27-3/16" | 1 |  |
| Porch brace | `PT-2x4` | 18" | 6 | 45° both ends |
| Porch sleeper | `PT-4x4` | 46-1/8" | 3 |  |
| Porch board | `PT-2x4` | 73" | 12 |  |
| Rafter | `SPF-2x4` | 56-9/16" | 14 | 37° at the ridge |
| Fly rafter | `SPF-2x4` | 56-9/16" | 4 | 37° at the ridge |
| Ridge board | `SPF-2x6` | 55" | 1 |  |
| Ridge board | `SPF-2x6` | 99-1/2" | 1 |  |
| Fascia | `PINE-1x4` | 78" | 4 |  |
| Rake board | `PINE-1x4` | 57-1/2" | 4 | 37° at the ridge |

Offcut share by stock: `PT-4x4` 11%, `PT-2x4` 9%, `SPF-2x4` 15%, `PINE-1x2` 17%, `PINE-1x4` 13%, `SPF-2x3` 10%, `T111-19/32` 19%, `SPF-2x6` 28%.

## 7. Little barn cut list

| Part | Material | Length | Qty | Note |
|---|---|---:|---:|---|
| Skid | `PT-4x4` | 96" | 3 |  |
| Deck rim | `PT-2x4` | 96" | 2 |  |
| Deck joist | `PT-2x4` | 93" | 5 |  |
| Deck block | `PT-2x4` | 21-3/4" | 2 |  |
| Deck block | `PT-2x4` | 22-1/2" | 2 |  |
| Side plate | `SPF-2x4` | 96" | 4 |  |
| Side stud | `SPF-2x4` | 56" | 8 |  |
| Nest jack | `SPF-2x4` | 18" | 4 |  |
| Nest header | `SPF-2x4` | 48-15/16" | 4 |  |
| Nest sill | `SPF-2x4` | 45-15/16" | 2 |  |
| Side cripple | `SPF-2x4` | 34-1/2" | 2 |  |
| Nest lip | `PINE-1x4` | 45-15/16" | 2 |  |
| Nest frame rail | `SPF-2x3` | 45-15/16" | 4 |  |
| Nest frame arm | `SPF-2x3` | 11" | 4 |  |
| Nest cleat | `SPF-2x3` | 8-3/4" | 4 |  |
| Nest box end pair | `T111-19/32` | 23-3/4" | 2 | top slopes from 12 in to 8 in above the nest floor |
| Nest box front | `T111-19/32` | 19-1/2" | 2 |  |
| Nest hinge board | `PINE-1x4` | 47-1/8" | 2 |  |
| Nest box trim | `PINE-1x4` | 19-1/2" | 4 |  |
| Nest box trim | `PINE-1x4` | 40-1/8" | 4 |  |
| Front bottom plate | `SPF-2x4` | 22-1/4" | 2 |  |
| Front top plate | `SPF-2x4` | 19-1/4" | 4 |  |
| Front stud | `SPF-2x4` | 54-1/2" | 2 |  |
| Door stud | `SPF-2x4` | 89-7/16" | 2 | 30° top |
| Door jack | `SPF-2x4` | 70-1/2" | 2 |  |
| Door header | `SPF-2x4` | 47-1/2" | 2 |  |
| Beam post | `SPF-2x4` | 21-11/16" | 4 |  |
| Ridge post | `SPF-2x4` | 27-1/4" | 1 |  |
| Gable block | `SPF-2x4` | 23" | 4 |  |
| Back plate | `SPF-2x4` | 89" | 2 |  |
| End stud | `SPF-2x4` | 56" | 7 |  |
| Gable stud | `SPF-2x4` | 31-15/16" | 2 | 30° top |
| Ridge post | `SPF-2x4` | 15-1/4" | 1 |  |
| Vent jack | `SPF-2x4` | 25" | 2 |  |
| Vent header | `SPF-2x4` | 15" | 2 |  |
| Vent sill | `SPF-2x4` | 12" | 1 |  |
| Vent cripple | `SPF-2x4` | 11-1/2" | 1 |  |
| Window block | `SPF-2x4` | 17-3/4" | 4 |  |
| Window block | `SPF-2x4` | 20-1/2" | 4 |  |
| Window side | `SPF-2x4` | 18-1/4" | 8 |  |
| Window trim | `PINE-1x2` | 19-1/2" | 8 |  |
| Window trim | `PINE-1x2` | 16-1/2" | 8 |  |
| Pop door block | `SPF-2x4` | 24-1/2" | 2 |  |
| Ramp cleat | `PINE-1x4` | 12" | 2 | ramp board from nest-box plywood |
| Door stile | `SPF-2x3` | 71-1/2" | 4 |  |
| Door rail | `SPF-2x3` | 16-7/8" | 6 |  |
| Barn door stile | `PINE-1x4` | 73-1/2" | 4 |  |
| Barn door rail | `PINE-1x4` | 16-1/2" | 3 |  |
| Barn door brace | `PINE-1x4` | 31-3/16" | 1 | corner to corner |
| Barn door short brace | `PINE-1x4` | 14-1/2" | 2 | cut to meet the long brace |
| Barn door rail | `PINE-1x4` | 15-1/2" | 3 |  |
| Barn door brace | `PINE-1x4` | 30-11/16" | 1 | corner to corner |
| Barn door short brace | `PINE-1x4` | 14-5/16" | 2 | cut to meet the long brace |
| Door trim | `PINE-1x4` | 73-1/2" | 2 |  |
| Door trim | `PINE-1x4` | 53" | 1 |  |
| Side siding | `T111-19/32` | 63-1/4" | 4 |  |
| Front siding | `T111-19/32` | 93-5/8" | 2 | one corner follows the roof, notched for the beam |
| Back siding | `T111-19/32` | 93-5/8" | 2 | one corner follows the roof, notched for the beam |
| Peak siding | `T111-19/32` | 18-7/8" | 4 | top slopes, notched for the ridge board |
| Corner trim | `PINE-1x4` | 65-1/4" | 4 |  |
| Corner trim | `PINE-1x4` | 59" | 4 |  |
| Skirt board | `PINE-1x4` | 91-11/16" | 2 |  |
| Skirt board | `PINE-1x4` | 21-1/2" | 4 |  |
| Band board | `PINE-1x4` | 18-1/2" | 2 |  |
| Band board | `PINE-1x4` | 57" | 1 |  |
| Loft door board | `PINE-1x4` | 21" | 2 |  |
| Loft door board | `PINE-1x4` | 13" | 2 |  |
| Loft door board | `PINE-1x4` | 19-1/16" | 1 | cut to fit the corners |
| Loft door board | `PINE-1x4` | 7-7/8" | 2 | cut to fit the corners |
| Roost | `SPF-2x4` | 89" | 2 | broad face up |
| Roost cleat | `SPF-2x4` | 35" | 2 |  |
| Top rafter | `SPF-2x4` | 39-3/8" | 10 | 30° both ends |
| Side rafter | `SPF-2x4` | 38-1/8" | 10 | 60° at the top |
| Top fly rafter | `SPF-2x4` | 39-3/8" | 4 | 30° both ends |
| Side fly rafter | `SPF-2x4` | 38-1/8" | 4 | 60° at the top |
| Ridge board | `SPF-2x6` | 112-1/2" | 1 |  |
| Roof beam | `SPF-2x6` | 112-1/2" | 2 |  |
| Fascia | `PINE-1x4` | 84" | 2 |  |
| Fascia | `PINE-1x4` | 30" | 2 |  |
| Top rake board | `PINE-1x4` | 38-5/8" | 4 | 30° at the ridge, 15° at the bend |
| Side rake board | `PINE-1x4` | 38-1/8" | 4 | 15° at the bend |

Offcut share by stock: `PT-4x4` 0%, `PT-2x4` 3%, `SPF-2x4` 3%, `PINE-1x4` 4%, `SPF-2x3` 15%, `T111-19/32` 9%, `PINE-1x2` 25%, `SPF-2x6` 6%.

## 8. Add-on 8x8 run, attached to the Saltbox's 4 ft side

7 panels, one of which carries the gate.

| Part | Material | Length | Qty |
|---|---|---:|---:|
| Run panel rail | `PT-2x4` | 48" | 14 |
| Run panel upright | `PT-2x4` | 69" | 14 |
| Run panel mid rail | `PT-2x4` | 45" | 7 |
| Gate post | `PT-2x4` | 66-1/2" | 1 |
| Gate stile | `PT-2x4` | 66" | 2 |
| Gate rail | `PT-2x4` | 29" | 3 |
| Gate brace | `PT-2x4` | 40-1/8" | 1 |
| Top joist | `PT-2x4` | 96" | 3 |

## 9. What M4 corrected

Drawing every part in place showed that some of the original numbers could not be built. Some rows are about coops that have since been replaced.

| Where | Was | Now | Why |
|---|---|---|---|
| Every run gate | No post | One "Gate post", floor to header | The gates are 26" and 36" wide in a 45" opening, so one side had nothing to close against. Usually one more 2x4 |
| Bantam run, back uprights | 70-1/16" | 70-15/16" | The roof's back seat is 7/8" higher (see M2), and the run carries the same rafters |
| Bantam run, end panel | Square top, 81-1/16" uprights | Sloping top rail, 81-1/8" and 71-1/4" uprights | A square panel would stick up through the roof |
| Breezeway end panels | Top rail as long as the bottom one; 1-1/2" short of the rafters | 45-13/16" top rail; uprights about 1-7/16" longer | A sloping rail is longer than a level one, and the gap under the end rafter was open to predators |
| Breezeway back panels | 67-1/2" uprights | 68-3/8" | The same 7/8" back seat as the other coops |
| Breezeway deck | 93" rims, 45" joists | 89" rims, 41-1/2" joists | The deck has to fit between the panels |
| Breezeway wall and partition studs | About 1-1/2" shorter, back stud 7/8" | Reach the plates | They follow the taller panels |
| Breezeway purlins | 96" + 60" | Rows alternate 78" + 78" and 30" + 96" + 30" | Joints now land on rafters and are staggered. Same number of boards |
| Homestead plywood, metal or shingle roof | 5 sheets | 4 | The parts of two nest banks fit in the roof's offcuts |
| Homestead with an attached run, mesh | 116.7 ft | 117.7 ft | A strip closes the space under the coop where it faces the run. No extra roll |


## 10. How the Saltbox and the Loft work

Nobody qualified in structures has checked any of this, and no unit has been built from it. They replaced Cottage and Bantam in January 2027.

**Saltbox**

- **The coop** is 8 ft wide and 4 ft deep, on six legs, with the base Cottage had. The legs are 9/16" longer.
- **The roof** is 9:12 on both sides, so every angled roof cut is 37°. Its ridge runs side to side, 17" from the front, so the back slope is longer and the back wall is 10-1/2" lower than the front one. The roofing is 30" and 49-1/2" long. Two 10 ft panels give two long pieces and half the nest lid each, and two more give the rest.
- **The ridge is a beam**: a 2x6 on a post in each end wall, with an 8 ft span. With unequal slopes a tie across the walls would not do the same work, so there is none. **This is the first thing someone qualified should check.**
- **The left post** stands on the top plate, with a short stud under it down to the nest box's doubled header. **The right post** stands on a doubled header that takes the place of the top plate, over the window and the chicken door.
- **The doors** are one 43-1/2" opening, framed as it was on Cottage. Each door has a 1x4 frame with an X. The left one laps the joint by 1/2" and holds the right one shut, and two bolts across the joint keep it closed. Two more, inside, hold the right one to the header and the curb. The battens behind both are 1/4" from the framing, so the bolts reach.
- **Attached run.** The low eave clears the top of a run 72" tall.

**Loft**

- **The coop** is 4 ft square on 30" legs, and its roof carries on over 4 ft of run behind it. The footprint is 4x8, so full sheets cover everything.
- **The roof** is 12:12, so every angled roof cut is 45°. The roofing is 48" down each slope: half an 8 ft panel.
- **The left wall** has one window in the middle, with a rafter over it. A doubled header as long as the wall carries that rafter and takes the place of the top plate.
- **The peaks** each have a 12" square opening between two studs, with a clear acrylic window in front and a louvered vent at the back. A short post above it holds the ridge.
- **The front wall, door, nest box, run and gate** are Farmhouse's, at this size. The gate is 67" tall.
- **Roof plywood** takes four sheets. The roof's own pieces fit on three, but no offcut is long enough for the 54" ramp.
- **Hens** have 16 sq ft inside and 32 in the run, because they can go under the coop.


## 11. Little barn + matching 12 ft run cut list

| Part | Material | Length | Qty | Note |
|---|---|---:|---:|---|
| Skid | `PT-4x4` | 96" | 3 |  |
| Deck rim | `PT-2x4` | 96" | 2 |  |
| Deck joist | `PT-2x4` | 93" | 5 |  |
| Deck block | `PT-2x4` | 21-3/4" | 2 |  |
| Deck block | `PT-2x4` | 22-1/2" | 2 |  |
| Side plate | `SPF-2x4` | 96" | 4 |  |
| Side stud | `SPF-2x4` | 56" | 8 |  |
| Nest jack | `SPF-2x4` | 18" | 4 |  |
| Nest header | `SPF-2x4` | 48-15/16" | 4 |  |
| Nest sill | `SPF-2x4` | 45-15/16" | 2 |  |
| Side cripple | `SPF-2x4` | 34-1/2" | 2 |  |
| Nest lip | `PINE-1x4` | 45-15/16" | 2 |  |
| Nest frame rail | `SPF-2x3` | 45-15/16" | 4 |  |
| Nest frame arm | `SPF-2x3` | 11" | 4 |  |
| Nest cleat | `SPF-2x3` | 8-3/4" | 4 |  |
| Nest box end pair | `T111-19/32` | 23-3/4" | 2 | top slopes from 12 in to 8 in above the nest floor |
| Nest box front | `T111-19/32` | 19-1/2" | 2 |  |
| Nest hinge board | `PINE-1x4` | 47-1/8" | 2 |  |
| Nest box trim | `PINE-1x4` | 19-1/2" | 4 |  |
| Nest box trim | `PINE-1x4` | 40-1/8" | 4 |  |
| Front bottom plate | `SPF-2x4` | 22-1/4" | 2 |  |
| Front top plate | `SPF-2x4` | 19-1/4" | 4 |  |
| Front stud | `SPF-2x4` | 54-1/2" | 2 |  |
| Door stud | `SPF-2x4` | 89-7/16" | 2 | 30° top |
| Door jack | `SPF-2x4` | 70-1/2" | 2 |  |
| Door header | `SPF-2x4` | 47-1/2" | 2 |  |
| Beam post | `SPF-2x4` | 21-11/16" | 4 |  |
| Ridge post | `SPF-2x4` | 27-1/4" | 1 |  |
| Gable block | `SPF-2x4` | 23" | 4 |  |
| Back plate | `SPF-2x4` | 89" | 2 |  |
| End stud | `SPF-2x4` | 56" | 7 |  |
| Gable stud | `SPF-2x4` | 31-15/16" | 2 | 30° top |
| Ridge post | `SPF-2x4` | 15-1/4" | 1 |  |
| Vent jack | `SPF-2x4` | 25" | 2 |  |
| Vent header | `SPF-2x4` | 15" | 2 |  |
| Vent sill | `SPF-2x4` | 12" | 1 |  |
| Vent cripple | `SPF-2x4` | 11-1/2" | 1 |  |
| Window block | `SPF-2x4` | 17-3/4" | 4 |  |
| Window block | `SPF-2x4` | 20-1/2" | 4 |  |
| Window side | `SPF-2x4` | 18-1/4" | 8 |  |
| Window trim | `PINE-1x2` | 19-1/2" | 8 |  |
| Window trim | `PINE-1x2` | 16-1/2" | 8 |  |
| Pop door block | `SPF-2x4` | 24-1/2" | 2 |  |
| Ramp cleat | `PINE-1x4` | 12" | 2 | ramp board from nest-box plywood |
| Door stile | `SPF-2x3` | 71-1/2" | 4 |  |
| Door rail | `SPF-2x3` | 16-7/8" | 6 |  |
| Barn door stile | `PINE-1x4` | 73-1/2" | 4 |  |
| Barn door rail | `PINE-1x4` | 16-1/2" | 3 |  |
| Barn door brace | `PINE-1x4` | 31-3/16" | 1 | corner to corner |
| Barn door short brace | `PINE-1x4` | 14-1/2" | 2 | cut to meet the long brace |
| Barn door rail | `PINE-1x4` | 15-1/2" | 3 |  |
| Barn door brace | `PINE-1x4` | 30-11/16" | 1 | corner to corner |
| Barn door short brace | `PINE-1x4` | 14-5/16" | 2 | cut to meet the long brace |
| Door trim | `PINE-1x4` | 73-1/2" | 2 |  |
| Door trim | `PINE-1x4` | 53" | 1 |  |
| Side siding | `T111-19/32` | 63-1/4" | 4 |  |
| Front siding | `T111-19/32` | 93-5/8" | 2 | one corner follows the roof, notched for the beam |
| Back siding | `T111-19/32` | 93-5/8" | 2 | one corner follows the roof, notched for the beam |
| Peak siding | `T111-19/32` | 18-7/8" | 4 | top slopes, notched for the ridge board |
| Corner trim | `PINE-1x4` | 65-1/4" | 4 |  |
| Corner trim | `PINE-1x4` | 59" | 4 |  |
| Skirt board | `PINE-1x4` | 91-11/16" | 2 |  |
| Skirt board | `PINE-1x4` | 21-1/2" | 4 |  |
| Band board | `PINE-1x4` | 18-1/2" | 2 |  |
| Band board | `PINE-1x4` | 57" | 1 |  |
| Loft door board | `PINE-1x4` | 21" | 2 |  |
| Loft door board | `PINE-1x4` | 13" | 2 |  |
| Loft door board | `PINE-1x4` | 19-1/16" | 1 | cut to fit the corners |
| Loft door board | `PINE-1x4` | 7-7/8" | 2 | cut to fit the corners |
| Roost | `SPF-2x4` | 89" | 2 | broad face up |
| Roost cleat | `SPF-2x4` | 35" | 2 |  |
| Top rafter | `SPF-2x4` | 39-3/8" | 22 | 30° both ends |
| Side rafter | `SPF-2x4` | 38-1/8" | 22 | 60° at the top |
| Top fly rafter | `SPF-2x4` | 39-3/8" | 4 | 30° both ends |
| Side fly rafter | `SPF-2x4` | 38-1/8" | 4 | 60° at the top |
| Ridge board | `SPF-2x6` | 105-1/2" | 1 |  |
| Roof beam | `SPF-2x6` | 105-1/2" | 2 |  |
| Ridge board | `SPF-2x6` | 72-7/8" | 1 |  |
| Roof beam | `SPF-2x6` | 72-7/8" | 2 |  |
| Ridge board | `SPF-2x6` | 78-1/8" | 1 |  |
| Roof beam | `SPF-2x6` | 78-1/8" | 2 |  |
| Fascia | `PINE-1x4` | 84" | 2 |  |
| Fascia | `PINE-1x4` | 95-1/4" | 2 |  |
| Fascia | `PINE-1x4` | 78-3/4" | 2 |  |
| Top rake board | `PINE-1x4` | 38-5/8" | 4 | 30° at the ridge, 15° at the bend |
| Side rake board | `PINE-1x4` | 38-1/8" | 4 | 15° at the bend |
| Run side rail | `PT-2x4` | 47-1/2" | 12 |  |
| Run side upright | `PT-2x4` | 62-3/16" | 12 |  |
| Run side mid rail | `PT-2x4` | 44-1/2" | 6 |  |
| Run top plate | `PT-2x4` | 71-5/16" | 4 |  |
| Run end rail | `PT-2x4` | 89" | 1 |  |
| Gate top rail | `PT-2x4` | 64" | 1 |  |
| Run end upright | `PT-2x4` | 63-11/16" | 2 |  |
| Run end beam post | `PT-2x4` | 86-7/8" | 2 |  |
| Gate stud | `PT-2x4` | 77" | 2 |  |
| Gate jack | `PT-2x4` | 73-1/2" | 2 |  |
| Run end top rail | `PT-2x4` | 11" | 2 |  |
| Run end mid rail | `PT-2x4` | 9-1/2" | 2 |  |
| Run end mid rail | `PT-2x4` | 10-3/4" | 2 |  |
| Gate header | `PT-2x4` | 39-1/2" | 2 |  |
| Run end post | `PT-2x4` | 30-1/2" | 1 |  |
| Run beam post | `PT-4x4` | 88-3/8" | 2 |  |
| Run ridge post | `PT-4x4` | 110-1/2" | 1 |  |
| Gate stile | `PT-2x4` | 73" | 2 |  |
| Gate rail | `PT-2x4` | 29" | 2 |  |
| Gate brace | `PT-2x4` | 72-1/16" | 1 | corner to corner |

Offcut share by stock: `PT-4x4` 4%, `PT-2x4` 13%, `SPF-2x4` 3%, `PINE-1x4` 4%, `SPF-2x3` 15%, `T111-19/32` 9%, `PINE-1x2` 25%, `SPF-2x6` 18%.

## 12. How the Little barn works

Nobody qualified in structures has checked any of this, and no unit has been built from it. It replaced Homestead in January 2027.

- **The coop** is 8 ft square on three skids, so its floor and walls are whole sheets. The floor, side walls, nest boxes and run sides are Garden cottage's at this size.
- **The roof** has two slopes on each side: 30° at the top and 60° below. Each takes 40" of roofing, so a 10 ft panel makes three pieces. Every angled cut on a rafter is 30° or 60°.
- **Three beams carry it.** The ridge and the bend on each side are 2x6s on posts, 33-1/2" from the middle. Most barn roofs have joints that plywood plates hold stiff, or ties across the coop at head height. With beams, the rafters only rest on them, and nothing pushes the walls apart. **The beams span 8 ft. Have them checked first.**
- **The posts** under the side beams stand on the top plates. In the back a stud stands right below each one. In front they land over the windows, so the plate there is doubled.
- **The ridge post** stands on the door header in front and on the vent's header at the back.
- **The bend** has bent metal trim over the lower roofing and under the upper. With metal panels, both slopes get foam strips.
- **Siding.** Two sheets on each end reach up to the bends, and two pieces above them fill the peak. All four peak pieces come from one sheet. Z-flashing goes over the lower sheets, with a 1x4 over the joint.
- **The loft door** is only boards on the siding. Nothing opens, so nothing leaks.
- **The doors** share a 44-1/2" opening. Each is cut from its own sheet, on a 2x3 frame. The left one laps the joint. The right one has a bolt inside into the header and one into the floor.
- **The chicken door** is always in the back wall, so that it opens into a run if there is one.
- **The run** is as wide and as tall as the barn, under the same roof. Past 8 ft, three 4x4s across the middle hold up the beams.
- **Two nest boxes**, one on each side, make six nests, enough for the 16 hens its floor holds. Each takes the place of two studs. Leave the left one out and it suits 12.
- **Head room** is 77-1/4" under the side beams and 99-1/4" under the ridge.

## 13. Framing review

Nobody qualified in structures has checked any of this yet, and no unit has been built from it.

| Where | Was | Now | Why |
|---|---|---|---|
| Cottage and Breezeway double doors | A wall stud between the two doors, with a single block over each | One clear opening 43-1/2" wide. Doubled 2x4 header on two jack studs, and a 2x4 curb below to hold litter in | The stud got in the way of cleaning. The doors now close against each other, behind a strip fixed to one of them |
| Raised legs | Four braces, front and back only | A 2x4 frame around the feet, and braces on all four sides | Nothing stopped the coop rocking front to back. The frame also holds the bottom of the mesh, so the separate sills are gone |
| Nest boxes | 1/2" plywood screwed to the wall | Boxes stand on a 2x4 shelf with two braces, and the lid is hinged to a 1x4 board | One 8 ft board per bank carries the weight of anyone leaning on it |
| Sloping roof ends | Bare rafters or purlin ends | A 1x4 rake board, tucked under the edge of the plywood | Keeps rain off the end grain. Purlins are 1-1/2" shorter to make room |
| Siding on Bantam, Cottage and Homestead | Covered 1-7/16" of a 4-1/4" floor frame | Covers all of it | Walls are 2-13/16" lower (2-3/4" on Homestead), so it takes no more sheets. Raised coops have legs 2-13/16" longer, so they are as tall as before. Breezeway's floor frame is inside its panels, which the siding already covers |
| Windows | Blocks above and below, trim above and below | A stud on each side too, sized to the opening the maker asks for, and 1x2 trim around the flange | They are bought as finished units, screwed through the flange into framing on all four sides. Next to a corner, the corner trim takes the place of one trim board |
| Cottage nest boxes | On the back | On the left end. A second bank goes in the middle of the back | The boxes sit on either side of a wall stud that stays whole. They are 10" above the floor, below the roost |
| Homestead with a gable | Doors under the eaves | Walk-in door, window and chicken door in the peaked end, nest boxes on the long left side | The peaked end is the front. With an attached run, the chicken door goes on the right side, inside the run. The door is 6'0" clear instead of 6'2-1/2", to fit its header under the slope |

**Window units.** Sizes follow common flush-mount aluminum shed windows that slide up and down. The 18x23 wants an 18-1/4" x 23-1/4" opening and the 12x18 a 12-1/4" x 18-1/4" one. A listing for the 12x18 gives 13-1/2" x 19-1/2" over the flange. The 18x23 is taken to be 19-1/2" x 24-1/2" by the same pattern, because no listing we found said so. Some sellers ask for 1/4" more. **Measure the window you buy before framing the opening.**


## 14. Farmhouse cut list

| Part | Material | Length | Qty | Note |
|---|---|---:|---:|---|
| Leg | `PT-4x4` | 18-1/2" | 6 |  |
| Leg brace | `PT-2x4` | 16" | 8 | 45° both ends |
| Deck rim | `PT-2x4` | 72" | 2 |  |
| Deck joist | `PT-2x4` | 45" | 4 |  |
| Side plate | `SPF-2x4` | 72" | 4 |  |
| Side stud | `SPF-2x4` | 51" | 8 |  |
| Nest jack | `SPF-2x4` | 18" | 2 |  |
| Nest header | `SPF-2x4` | 48-15/16" | 2 |  |
| Nest sill | `SPF-2x4` | 45-15/16" | 1 |  |
| Side cripple | `SPF-2x4` | 29-1/2" | 2 |  |
| Nest lip | `PINE-1x4` | 45-15/16" | 1 |  |
| Window block | `SPF-2x4` | 22-1/2" | 4 |  |
| Window side | `SPF-2x4` | 23-1/4" | 4 |  |
| Window trim | `PINE-1x2` | 24-1/2" | 4 |  |
| Window trim | `PINE-1x2` | 22-1/2" | 4 |  |
| Nest frame rail | `SPF-2x3` | 45-15/16" | 2 |  |
| Nest frame arm | `SPF-2x3` | 11" | 2 |  |
| Nest cleat | `SPF-2x3` | 8-3/4" | 2 |  |
| Nest box end pair | `T111-19/32` | 23-3/4" | 1 | top slopes from 12 in to 8 in above the nest floor |
| Nest box front | `T111-19/32` | 19-1/2" | 1 |  |
| Nest hinge board | `PINE-1x4` | 47-1/8" | 1 |  |
| Nest box trim | `PINE-1x4` | 19-1/2" | 2 |  |
| Nest box trim | `PINE-1x4` | 40-1/8" | 2 |  |
| Front plate | `SPF-2x4` | 41" | 1 |  |
| Front stud | `SPF-2x4` | 49" | 4 |  |
| Door header | `SPF-2x4` | 41" | 2 |  |
| Door curb | `SPF-2x4` | 26" | 1 |  |
| Ridge post | `SPF-2x4` | 17-3/16" | 2 |  |
| Access door batten | `SPF-2x3` | 24-1/2" | 2 |  |
| Barn door stile | `PINE-1x4` | 47" | 2 |  |
| Barn door rail | `PINE-1x4` | 20-1/2" | 2 |  |
| Barn door brace | `PINE-1x4` | 44-15/16" | 1 | corner to corner |
| Barn door short brace | `PINE-1x4` | 21-9/16" | 2 | cut to meet the long brace |
| Door trim | `PINE-1x4` | 52" | 2 |  |
| Door trim | `PINE-1x4` | 34-1/2" | 1 |  |
| Back plate | `SPF-2x4` | 41" | 2 |  |
| Back stud | `SPF-2x4` | 51" | 3 |  |
| Pop door block | `SPF-2x4` | 18-1/4" | 2 |  |
| Ramp cleat | `PINE-1x4` | 12" | 3 | ramp board from nest-box plywood |
| Side siding | `T111-19/32` | 58-1/4" | 2 |  |
| Side siding halves | `T111-19/32` | 58-1/4" | 1 | one sheet ripped down the middle |
| End siding | `T111-19/32` | 78-15/16" | 2 | comes to a point, notched for the ridge board |
| Corner trim | `PINE-1x4` | 60-1/4" | 4 |  |
| Corner trim | `PINE-1x4` | 56-1/8" | 4 |  |
| Skirt board | `PINE-1x4` | 43-11/16" | 2 |  |
| Skirt board | `PINE-1x4` | 66-3/16" | 1 |  |
| Skirt board | `PINE-1x4` | 9-1/2" | 2 |  |
| Roost | `SPF-2x4` | 65" | 1 | broad face up |
| Roost cleat | `SPF-2x4` | 13" | 1 |  |
| Roost cleat | `SPF-2x4` | 21-1/4" | 1 |  |
| Rafter | `SPF-2x4` | 36-9/16" | 8 | 37° at the ridge |
| Fly rafter | `SPF-2x4` | 36-9/16" | 4 | 37° at the ridge |
| Ceiling tie | `SPF-2x4` | 47" | 2 |  |
| Ridge board | `SPF-2x4` | 82-1/2" | 1 |  |
| Fascia | `PINE-1x4` | 84" | 2 |  |
| Rake board | `PINE-1x4` | 37-1/2" | 4 | 37° at the ridge |

Offcut share by stock: `PT-4x4` 42%, `PT-2x4` 21%, `SPF-2x4` 7%, `PINE-1x4` 4%, `PINE-1x2` 35%, `SPF-2x3` 6%, `T111-19/32` 22%.

## 15. Farmhouse + matching 4x8 run cut list

| Part | Material | Length | Qty | Note |
|---|---|---:|---:|---|
| Leg | `PT-4x4` | 18-1/2" | 6 |  |
| Leg brace | `PT-2x4` | 16" | 8 | 45° both ends |
| Deck rim | `PT-2x4` | 72" | 2 |  |
| Deck joist | `PT-2x4` | 45" | 4 |  |
| Side plate | `SPF-2x4` | 72" | 4 |  |
| Side stud | `SPF-2x4` | 51" | 8 |  |
| Nest jack | `SPF-2x4` | 18" | 2 |  |
| Nest header | `SPF-2x4` | 48-15/16" | 2 |  |
| Nest sill | `SPF-2x4` | 45-15/16" | 1 |  |
| Side cripple | `SPF-2x4` | 29-1/2" | 2 |  |
| Nest lip | `PINE-1x4` | 45-15/16" | 1 |  |
| Window block | `SPF-2x4` | 22-1/2" | 4 |  |
| Window side | `SPF-2x4` | 23-1/4" | 4 |  |
| Window trim | `PINE-1x2` | 24-1/2" | 4 |  |
| Window trim | `PINE-1x2` | 22-1/2" | 4 |  |
| Nest frame rail | `SPF-2x3` | 45-15/16" | 2 |  |
| Nest frame arm | `SPF-2x3` | 11" | 2 |  |
| Nest cleat | `SPF-2x3` | 8-3/4" | 2 |  |
| Nest box end pair | `T111-19/32` | 23-3/4" | 1 | top slopes from 12 in to 8 in above the nest floor |
| Nest box front | `T111-19/32` | 19-1/2" | 1 |  |
| Nest hinge board | `PINE-1x4` | 47-1/8" | 1 |  |
| Nest box trim | `PINE-1x4` | 19-1/2" | 2 |  |
| Nest box trim | `PINE-1x4` | 40-1/8" | 2 |  |
| Front plate | `SPF-2x4` | 41" | 1 |  |
| Front stud | `SPF-2x4` | 49" | 4 |  |
| Door header | `SPF-2x4` | 41" | 2 |  |
| Door curb | `SPF-2x4` | 26" | 1 |  |
| Ridge post | `SPF-2x4` | 17-3/16" | 2 |  |
| Access door batten | `SPF-2x3` | 24-1/2" | 2 |  |
| Barn door stile | `PINE-1x4` | 47" | 2 |  |
| Barn door rail | `PINE-1x4` | 20-1/2" | 2 |  |
| Barn door brace | `PINE-1x4` | 44-15/16" | 1 | corner to corner |
| Barn door short brace | `PINE-1x4` | 21-9/16" | 2 | cut to meet the long brace |
| Door trim | `PINE-1x4` | 52" | 2 |  |
| Door trim | `PINE-1x4` | 34-1/2" | 1 |  |
| Back plate | `SPF-2x4` | 41" | 2 |  |
| Back stud | `SPF-2x4` | 51" | 3 |  |
| Pop door block | `SPF-2x4` | 18-1/4" | 2 |  |
| Ramp cleat | `PINE-1x4` | 12" | 3 | ramp board from nest-box plywood |
| Side siding | `T111-19/32` | 58-1/4" | 2 |  |
| Side siding halves | `T111-19/32` | 58-1/4" | 1 | one sheet ripped down the middle |
| End siding | `T111-19/32` | 78-15/16" | 2 | comes to a point, notched for the ridge board |
| Corner trim | `PINE-1x4` | 60-1/4" | 4 |  |
| Corner trim | `PINE-1x4` | 56-1/8" | 4 |  |
| Skirt board | `PINE-1x4` | 43-11/16" | 2 |  |
| Skirt board | `PINE-1x4` | 66-3/16" | 1 |  |
| Skirt board | `PINE-1x4` | 9-1/2" | 2 |  |
| Roost | `SPF-2x4` | 65" | 1 | broad face up |
| Roost cleat | `SPF-2x4` | 13" | 1 |  |
| Roost cleat | `SPF-2x4` | 21-1/4" | 1 |  |
| Rafter | `SPF-2x4` | 36-9/16" | 18 | 37° at the ridge |
| Fly rafter | `SPF-2x4` | 36-9/16" | 4 | 37° at the ridge |
| Ceiling tie | `SPF-2x4` | 47" | 6 |  |
| Ridge board | `SPF-2x4` | 75-1/2" | 1 |  |
| Ridge board | `SPF-2x4` | 103" | 1 |  |
| Fascia | `PINE-1x4` | 96" | 2 |  |
| Fascia | `PINE-1x4` | 84" | 2 |  |
| Rake board | `PINE-1x4` | 37-1/2" | 4 | 37° at the ridge |
| Run side rail | `PT-2x4` | 48" | 8 |  |
| Run side upright | `PT-2x4` | 68-11/16" | 8 |  |
| Run side mid rail | `PT-2x4` | 45" | 4 |  |
| Run top plate | `PT-2x4` | 96" | 2 |  |
| Run end rail | `PT-2x4` | 41" | 1 |  |
| Run end upright | `PT-2x4` | 68-3/16" | 2 |  |
| Run end header | `PT-2x4` | 41" | 1 |  |
| Ridge post | `PT-2x4` | 17-3/16" | 1 |  |
| Gate stile | `PT-2x4` | 67-11/16" | 2 |  |
| Gate rail | `PT-2x4` | 30-1/2" | 2 |  |
| Gate brace | `PT-2x4` | 67-15/16" | 1 | corner to corner |
| Base rail | `PT-2x4` | 48" | 2 |  |
| Base tie | `PT-2x4` | 69" | 2 |  |

Offcut share by stock: `PT-4x4` 42%, `PT-2x4` 13%, `SPF-2x4` 5%, `PINE-1x4` 3%, `PINE-1x2` 35%, `SPF-2x3` 6%, `T111-19/32` 22%.

## 16. How the Farmhouse works

Nobody qualified in structures has checked any of this, and no unit has been built from it.

- **The coop** is 4 ft wide and 6 ft deep, on six legs. A peaked end faces front with a barn door in it.
- **The roof** is 9:12, a 3-4-5 triangle, so every angled roof cut is 37°. The roofing is 40" down each slope: a third of a 10 ft panel. The ridge runs front to back on a post in each end wall, and a ceiling tie beside every rafter pair between the walls keeps the sides from spreading.
- **The side walls** carry the rafters. The nest opening takes the place of two studs, so it has a doubled 2x4 header on jack studs.
- **The front header** is as wide as the wall and takes the place of its top plate, so all four studs stand under it. The door opening is 26" x 45-1/2".
- **The roost** rests on a 2x4 cleat at each end. The front one crosses the two studs left of the door and reaches 5-1/2" past them into the doorway. The back one crosses the left and middle studs. Until 2026-12-31 the plan had no cleats, and nothing held the roost up. The other coops had the same mistake and now have cleats too, across two or more studs. A-frame's roosts stand on their own legs.
- **The nest box** is one box with three 15" x 14" nests and a lid on top. It hangs on the outside wall on a 2x3 frame, and its end panels run down to cleats so they work as brackets. The third of a roof panel left over after the roof covers the lid.
- **2x3s** go where they carry little: the door battens and the nest box frame. Everything that holds up the roof is still 2x4.
- **The run** is 4 ft wide and 4, 6 or 8 ft long, under the same roof. The space below the coop is closed in with mesh and counts as run. Roof sheets and fascia boards meet over the first rafter of the run. The ridge board is joined over the post in the coop's back wall.
- **Ground anchors** hold it down in wind: 4, or 6 with a run. There is no concrete. Whether that is enough depends on the soil and the wind, which someone qualified has to check.
- **Siding** takes five sheets: one for each peaked end, one for each side, and one ripped down the middle for the back 2 ft of both sides. The nest box comes from the offcuts.
- **Hardware cloth** with a run: each side panel's height, the end up to its peak, 16" under three sides of the coop, and a 24" apron all the way around.


## 17. How rain is kept out

Before this, the roofing stopped 1/4" to 2" short of the edge boards, and the drip edge was bought but had no place in the design. Nobody has built these edges from this plan yet.

- **Low edges.** Rafters, fly rafters and rake boards are shorter: 2-7/8" on a slanted roof, 2-1/4" on a 3:12 gable and 2-1/2" on Farmhouse. Panels keep the lengths that divide a 10 ft panel, so they now hang 1-3/8" past the fascia. Shingles hang 1/2" past it.
- **Plywood** runs over the fascia boards to their outer face, so the drip edge has solid wood under it.
- **Sloping ends.** Shingles hang 1/2" past the rake boards over a drip edge. Metal panels end flush, under a trim that covers their edge.
- **High edge of a slanted roof.** The roofing is flush with the front of the board, under a cap that lies on the roofing and covers the board.
- **Breezeway's metal roof** has no plywood, so its fascia boards now cover the ends of the purlins. It has no second layer if a panel leaks.
- **Counts.** Trim comes in 10 ft lengths, with 5% added for laps and corners. Side trim replaces drip edge at the sloping ends of a metal roof. Foam strips come in 12 ft packs, counted once for the low edges and once for the ridge or high edge. Butyl tape goes under both, under the side trim and, at 3:12, between the panels.
- **Nest lids** get a rubber strip over the hinge joint.
- **PVC** was dropped as a roof. Its maker limits it to open, ventilated structures, and it has no second layer.


## 18. Garden cottage cut list

| Part | Material | Length | Qty | Note |
|---|---|---:|---:|---|
| Skid | `PT-4x4` | 96" | 3 |  |
| Deck rim | `PT-2x4` | 96" | 2 |  |
| Deck joist | `PT-2x4` | 77" | 5 |  |
| Deck block | `PT-2x4` | 21-3/4" | 2 |  |
| Deck block | `PT-2x4` | 22-1/2" | 2 |  |
| Side plate | `SPF-2x4` | 96" | 4 |  |
| Side stud | `SPF-2x4` | 56" | 9 |  |
| Nest jack | `SPF-2x4` | 18" | 2 |  |
| Nest header | `SPF-2x4` | 48-15/16" | 2 |  |
| Nest sill | `SPF-2x4` | 45-15/16" | 1 |  |
| Side cripple | `SPF-2x4` | 34-1/2" | 1 |  |
| Nest lip | `PINE-1x4` | 45-15/16" | 1 |  |
| Nest frame rail | `SPF-2x3` | 45-15/16" | 2 |  |
| Nest frame arm | `SPF-2x3` | 11" | 2 |  |
| Nest cleat | `SPF-2x3` | 8-3/4" | 2 |  |
| Nest box end pair | `T111-19/32` | 23-3/4" | 1 | top slopes from 12 in to 8 in above the nest floor |
| Nest box front | `T111-19/32` | 19-1/2" | 1 |  |
| Nest hinge board | `PINE-1x4` | 47-1/8" | 1 |  |
| Nest box trim | `PINE-1x4` | 19-1/2" | 2 |  |
| Nest box trim | `PINE-1x4` | 40-1/8" | 2 |  |
| Front bottom plate | `SPF-2x4` | 22-1/4" | 2 |  |
| Front top plate | `SPF-2x4` | 19-1/4" | 2 |  |
| Door stud | `SPF-2x4` | 74-9/16" | 2 | 37° top |
| Door jack | `SPF-2x4` | 70-1/2" | 2 |  |
| Door header | `SPF-2x4` | 31-1/2" | 2 |  |
| Ridge post | `SPF-2x4` | 10-11/16" | 1 |  |
| Ridge post | `SPF-2x4` | 27-3/16" | 1 |  |
| Back plate | `SPF-2x4` | 73" | 2 |  |
| End stud | `SPF-2x4` | 56" | 7 |  |
| Gable stud | `SPF-2x4` | 11-7/16" | 2 | 37° top |
| Window block | `SPF-2x4` | 22-1/2" | 2 |  |
| Window block | `SPF-2x4` | 20-1/2" | 4 |  |
| Window block | `SPF-2x4` | 17-3/4" | 4 |  |
| Window side | `SPF-2x4` | 18-1/4" | 10 |  |
| Window trim | `PINE-1x2` | 19-1/2" | 10 |  |
| Window trim | `PINE-1x2` | 16-1/2" | 10 |  |
| Pop door block | `SPF-2x4` | 21-3/4" | 2 |  |
| Ramp cleat | `PINE-1x4` | 12" | 2 | ramp board from nest-box plywood |
| Door stile | `SPF-2x3` | 71-1/2" | 2 |  |
| Door rail | `SPF-2x3` | 23" | 3 |  |
| Barn door stile | `PINE-1x4` | 73-1/2" | 2 |  |
| Barn door rail | `PINE-1x4` | 23" | 3 |  |
| Barn door brace | `PINE-1x4` | 35-1/16" | 1 | corner to corner |
| Barn door short brace | `PINE-1x4` | 16" | 2 | cut to meet the long brace |
| Door trim | `PINE-1x4` | 73-1/2" | 2 |  |
| Door trim | `PINE-1x4` | 37" | 1 |  |
| Side siding | `T111-19/32` | 63-1/4" | 4 |  |
| Front siding, middle | `T111-19/32` | 95-15/16" | 1 | comes to a point, notched for the ridge board |
| Front siding sides | `T111-19/32` | 84-1/8" | 1 | both from one sheet; the tops slope |
| Back siding, middle | `T111-19/32` | 95-15/16" | 1 | comes to a point, notched for the ridge board |
| Back siding sides | `T111-19/32` | 78-1/2" | 1 | both from one sheet; the tops slope |
| Corner trim | `PINE-1x4` | 65-1/4" | 4 |  |
| Corner trim | `PINE-1x4` | 61-1/8" | 4 |  |
| Skirt board | `PINE-1x4` | 75-11/16" | 2 |  |
| Skirt board | `PINE-1x4` | 90-3/16" | 1 |  |
| Skirt board | `PINE-1x4` | 21-1/2" | 2 |  |
| Roost | `SPF-2x4` | 73" | 2 | broad face up |
| Roost cleat | `SPF-2x4` | 35" | 2 |  |
| Rafter | `SPF-2x4` | 56-9/16" | 10 | 37° at the ridge |
| Fly rafter | `SPF-2x4` | 56-9/16" | 4 | 37° at the ridge |
| Ridge board | `SPF-2x6` | 112-1/2" | 1 |  |
| Fascia | `PINE-1x4` | 60" | 2 |  |
| Fascia | `PINE-1x4` | 54" | 2 |  |
| Rake board | `PINE-1x4` | 57-1/2" | 4 | 37° at the ridge |

Offcut share by stock: `PT-4x4` 0%, `PT-2x4` 13%, `SPF-2x4` 15%, `PINE-1x4` 15%, `SPF-2x3` 10%, `T111-19/32` 15%, `PINE-1x2` 6%, `SPF-2x6` 6%.

## 19. Garden cottage + matching 12 ft run cut list

| Part | Material | Length | Qty | Note |
|---|---|---:|---:|---|
| Skid | `PT-4x4` | 96" | 3 |  |
| Deck rim | `PT-2x4` | 96" | 2 |  |
| Deck joist | `PT-2x4` | 77" | 5 |  |
| Deck block | `PT-2x4` | 21-3/4" | 2 |  |
| Deck block | `PT-2x4` | 22-1/2" | 2 |  |
| Side plate | `SPF-2x4` | 96" | 4 |  |
| Side stud | `SPF-2x4` | 56" | 9 |  |
| Nest jack | `SPF-2x4` | 18" | 2 |  |
| Nest header | `SPF-2x4` | 48-15/16" | 2 |  |
| Nest sill | `SPF-2x4` | 45-15/16" | 1 |  |
| Side cripple | `SPF-2x4` | 34-1/2" | 1 |  |
| Nest lip | `PINE-1x4` | 45-15/16" | 1 |  |
| Nest frame rail | `SPF-2x3` | 45-15/16" | 2 |  |
| Nest frame arm | `SPF-2x3` | 11" | 2 |  |
| Nest cleat | `SPF-2x3` | 8-3/4" | 2 |  |
| Nest box end pair | `T111-19/32` | 23-3/4" | 1 | top slopes from 12 in to 8 in above the nest floor |
| Nest box front | `T111-19/32` | 19-1/2" | 1 |  |
| Nest hinge board | `PINE-1x4` | 47-1/8" | 1 |  |
| Nest box trim | `PINE-1x4` | 19-1/2" | 2 |  |
| Nest box trim | `PINE-1x4` | 40-1/8" | 2 |  |
| Front bottom plate | `SPF-2x4` | 22-1/4" | 2 |  |
| Front top plate | `SPF-2x4` | 19-1/4" | 2 |  |
| Door stud | `SPF-2x4` | 74-9/16" | 2 | 37° top |
| Door jack | `SPF-2x4` | 70-1/2" | 2 |  |
| Door header | `SPF-2x4` | 31-1/2" | 2 |  |
| Ridge post | `SPF-2x4` | 10-11/16" | 1 |  |
| Ridge post | `SPF-2x4` | 27-3/16" | 1 |  |
| Back plate | `SPF-2x4` | 73" | 2 |  |
| End stud | `SPF-2x4` | 56" | 7 |  |
| Gable stud | `SPF-2x4` | 11-7/16" | 2 | 37° top |
| Window block | `SPF-2x4` | 22-1/2" | 2 |  |
| Window block | `SPF-2x4` | 20-1/2" | 4 |  |
| Window block | `SPF-2x4` | 17-3/4" | 4 |  |
| Window side | `SPF-2x4` | 18-1/4" | 10 |  |
| Window trim | `PINE-1x2` | 19-1/2" | 10 |  |
| Window trim | `PINE-1x2` | 16-1/2" | 10 |  |
| Pop door block | `SPF-2x4` | 22-1/2" | 2 |  |
| Ramp cleat | `PINE-1x4` | 12" | 2 | ramp board from nest-box plywood |
| Door stile | `SPF-2x3` | 71-1/2" | 2 |  |
| Door rail | `SPF-2x3` | 23" | 3 |  |
| Barn door stile | `PINE-1x4` | 73-1/2" | 2 |  |
| Barn door rail | `PINE-1x4` | 23" | 3 |  |
| Barn door brace | `PINE-1x4` | 35-1/16" | 1 | corner to corner |
| Barn door short brace | `PINE-1x4` | 16" | 2 | cut to meet the long brace |
| Door trim | `PINE-1x4` | 73-1/2" | 2 |  |
| Door trim | `PINE-1x4` | 37" | 1 |  |
| Side siding | `T111-19/32` | 63-1/4" | 4 |  |
| Front siding, middle | `T111-19/32` | 95-15/16" | 1 | comes to a point, notched for the ridge board |
| Front siding sides | `T111-19/32` | 84-1/8" | 1 | both from one sheet; the tops slope |
| Back siding, middle | `T111-19/32` | 95-15/16" | 1 | comes to a point, notched for the ridge board |
| Back siding sides | `T111-19/32` | 78-1/2" | 1 | both from one sheet; the tops slope |
| Corner trim | `PINE-1x4` | 65-1/4" | 4 |  |
| Corner trim | `PINE-1x4` | 61-1/8" | 4 |  |
| Skirt board | `PINE-1x4` | 75-11/16" | 2 |  |
| Skirt board | `PINE-1x4` | 90-3/16" | 1 |  |
| Skirt board | `PINE-1x4` | 21-1/2" | 2 |  |
| Roost | `SPF-2x4` | 73" | 2 | broad face up |
| Roost cleat | `SPF-2x4` | 35" | 2 |  |
| Rafter | `SPF-2x4` | 56-9/16" | 22 | 37° at the ridge |
| Fly rafter | `SPF-2x4` | 56-9/16" | 4 | 37° at the ridge |
| Ridge board | `SPF-2x6` | 105-1/2" | 1 |  |
| Ridge board | `SPF-2x6` | 72-7/8" | 1 |  |
| Ridge board | `SPF-2x6` | 78-1/8" | 1 |  |
| Fascia | `PINE-1x4` | 84" | 2 |  |
| Fascia | `PINE-1x4` | 95-1/4" | 2 |  |
| Fascia | `PINE-1x4` | 78-3/4" | 2 |  |
| Rake board | `PINE-1x4` | 57-1/2" | 4 | 37° at the ridge |
| Run side rail | `PT-2x4` | 47-1/2" | 12 |  |
| Run side upright | `PT-2x4` | 62-3/16" | 12 |  |
| Run side mid rail | `PT-2x4` | 44-1/2" | 6 |  |
| Run top plate | `PT-2x4` | 71-5/16" | 4 |  |
| Run end rail | `PT-2x4` | 73" | 1 |  |
| Run end upright | `PT-2x4` | 63-11/16" | 2 |  |
| Gate stud | `PT-2x4` | 79-1/4" | 2 | 37° top |
| Gate jack | `PT-2x4` | 73-1/2" | 2 |  |
| Run end top rail | `PT-2x4` | 15-1/4" | 2 |  |
| Run end mid rail | `PT-2x4` | 13-3/4" | 2 |  |
| Gate header | `PT-2x4` | 39-1/2" | 2 |  |
| Run end post | `PT-2x4` | 15-3/8" | 1 |  |
| Run ridge post | `PT-4x4` | 93-7/8" | 1 |  |
| Gate stile | `PT-2x4` | 73" | 2 |  |
| Gate rail | `PT-2x4` | 29" | 2 |  |
| Gate brace | `PT-2x4` | 72-1/16" | 1 | corner to corner |

Offcut share by stock: `PT-4x4` 1%, `PT-2x4` 16%, `SPF-2x4` 21%, `PINE-1x4` 14%, `SPF-2x3` 10%, `T111-19/32` 15%, `PINE-1x2` 6%, `SPF-2x6` 18%.

## 20. How the Garden cottage works

Nobody qualified in structures has checked any of this, and no unit has been built from it.

- **The coop** is 6 ft 8 in wide and 8 ft deep, on three pressure-treated 4x4 skids that sit on nine pavers. There is no concrete. A peaked end faces front, with a door you walk through.
- **Why 6 ft 8 in.** With the same 9:12 roof and the same eaves as Farmhouse, that width makes each slope of roofing 60": half a 10 ft panel. The roof reaches 12" past the front, over the door, and 6" past the back.
- **Why the side walls are 59".** The peak of the end walls then comes out of an 8 ft sheet of siding, with 1/16" to spare. There is about 7 ft of headroom under the ridge, and 6 ft or more in the middle 42".
- **The ridge is a beam**: a 2x6 on a post in each end wall, with an 8 ft span and 12" past the front. Ceiling ties like Farmhouse's would be at head height. The rafters hang from the ridge, so how they are fastened to it matters. **This is the first thing someone qualified should check.**
- **The front header** carries the ridge post. It is a doubled 2x4 over a 28-1/2" opening, on a jack stud at each end. It sits higher than the side walls, so the top plate stops at the full studs beside the door, which reach the end rafter.
- **The doorway** is 28-1/2" x 72" from the floor. The bottom plate is cut out of it, so nothing is in the way of a broom.
- **The door** is siding cut from the wall on a 2x3 frame, faced with 1x4s and an X below its middle rail. It laps the wall 3/4" on all sides.
- **Windows** are all 12x18, the only size that fits beside the door: one on the left, two on the right and two in front. The ones on the right are clear of the nest box lid when it is open.
- **The nest box** is the same as Farmhouse's, on the right.
- **Siding** takes eight sheets: two for each side and two for each end. In front, the joints between sheets are behind the door's casing. In back, the middle sheet is whole.
- **Roof plywood** takes four sheets, nest box parts and ramp included. Each slope has a row 48" wide and a 10-1/4" strip along the ridge, with their joints on different rafters.
- **Air** comes in under the eaves through mesh, all along both sides, so the back wall needs no vent. One can be added for hot places.
- **The run** goes behind the coop, as wide as it and under the same roof. It is 8, 12 or 16 ft long, measured from the framing of the coop's back wall to the outside of its far end. The runs for the other coops are taller than these eaves, so they don't fit.
- **With a run**, the chicken door moves from the left side to the middle of the back wall. Mesh behind the skids closes off the space under the coop, which is not part of the run.
- **The run's ridge** is the same 2x6, joined over the post in the coop's back wall. A 12 or 16 ft run has a 4x4 post on a paver halfway along, so no span is much over 8 ft. **It needs the same check as the coop's ridge.**
- **The run's gate** is in the far end, 36" x 73", framed like the coop's door with a doubled header under the end post. The run's side plates, longer than a board on the two long runs, are joined in the middle of a panel.
- **Ground anchors**: 4 for the coop, 2 more for an 8 ft run and 4 more for the longer ones.
- **Roof plywood** with a run takes 7, 8 or 10 sheets, and the fascia is joined on rafters.
- **Hardware cloth** with a run: each side panel's height, two strips up to the peak at the far end, the gate, a strip behind the skids, and a 24" apron around the run's three open sides.


## 21. Modern cut list

| Part | Material | Length | Qty | Note |
|---|---|---:|---:|---|
| Skid | `PT-4x4` | 96" | 3 |  |
| Deck rim | `PT-2x4` | 96" | 2 |  |
| Deck joist | `PT-2x4` | 69" | 5 |  |
| Deck block | `PT-2x4` | 21-3/4" | 2 |  |
| Deck block | `PT-2x4` | 22-1/2" | 2 |  |
| Low wall plate | `SPF-2x4` | 96" | 2 |  |
| Low wall stud | `SPF-2x4` | 63-3/8" | 5 |  |
| High wall plate | `SPF-2x4` | 96" | 2 |  |
| High wall stud | `SPF-2x4` | 86-1/4" | 2 |  |
| Side stud | `SPF-2x4` | 86-1/4" | 2 |  |
| Nest jack | `SPF-2x4` | 18" | 2 |  |
| Nest header | `SPF-2x4` | 48-15/16" | 2 |  |
| Nest sill | `SPF-2x4` | 45-15/16" | 1 |  |
| Nest lip | `PINE-1x4` | 45-15/16" | 1 |  |
| Nest frame rail | `SPF-2x3` | 45-15/16" | 2 |  |
| Nest frame arm | `SPF-2x3` | 11" | 2 |  |
| Nest cleat | `SPF-2x3` | 8-3/4" | 2 |  |
| Nest box end pair | `T111-19/32` | 23-3/4" | 1 | top slopes from 12 in to 8 in above the nest floor |
| Nest box front | `T111-19/32` | 19-1/2" | 1 |  |
| Nest hinge board | `PINE-1x4` | 47-1/8" | 1 |  |
| Nest box trim | `PINE-1x4` | 19-1/2" | 2 |  |
| Nest box trim | `PINE-1x4` | 40-1/8" | 2 |  |
| Long window header | `SPF-2x4` | 48-15/16" | 2 |  |
| Long window jack | `SPF-2x4` | 61-1/4" | 2 |  |
| Long window sill | `SPF-2x4` | 45-15/16" | 1 |  |
| Long window cripple | `SPF-2x4` | 49-1/2" | 1 |  |
| Long window side | `SPF-2x4` | 10-1/4" | 2 |  |
| Window trim | `PINE-1x2` | 11-1/2" | 2 |  |
| Window trim | `PINE-1x2` | 39-1/2" | 2 |  |
| Front bottom plate | `SPF-2x4` | 33-1/2" | 1 |  |
| Front bottom plate | `SPF-2x4` | 3" | 1 |  |
| Back bottom plate | `SPF-2x4` | 65" | 1 |  |
| End top plate | `SPF-2x4` | 68-1/2" | 2 | 18° ends |
| End stud, low corner | `SPF-2x4` | 63-13/16" | 2 | 18° top |
| End stud, at the siding joint | `SPF-2x4` | 70-3/8" | 2 | 18° top |
| End stud, middle | `SPF-2x4` | 78-3/8" | 1 | 18° top |
| End stud, high corner | `SPF-2x4` | 85" | 2 | 18° top |
| Door stud | `SPF-2x4` | 74" | 1 | 18° top |
| Door jack | `SPF-2x4` | 70-1/2" | 2 |  |
| Door header | `SPF-2x4` | 31-1/2" | 2 |  |
| Door cripple | `SPF-2x4` | 5-1/2" | 1 | 18° top |
| Window block | `SPF-2x4` | 22-1/2" | 4 |  |
| Window side | `SPF-2x4` | 23-1/4" | 4 |  |
| Window trim | `PINE-1x2` | 24-1/2" | 4 |  |
| Window trim | `PINE-1x2` | 22-1/2" | 4 |  |
| Pop door block | `SPF-2x4` | 21-3/4" | 2 |  |
| Ramp cleat | `PINE-1x4` | 12" | 2 | ramp board from nest-box plywood |
| Ramp block | `PINE-1x4` | 12" | 1 |  |
| Door stile | `SPF-2x3` | 71-1/2" | 2 |  |
| Door rail | `SPF-2x3` | 23" | 3 |  |
| Barn door stile | `PINE-1x4` | 73-1/2" | 2 |  |
| Barn door rail | `PINE-1x4` | 23" | 2 |  |
| Door trim | `PINE-1x4` | 77" | 2 |  |
| Door trim | `PINE-1x4` | 37" | 1 |  |
| Low side siding | `T111-19/32` | 69-1/4" | 2 |  |
| High side siding | `T111-19/32` | 93-1/2" | 2 |  |
| End siding | `T111-19/32` | 93-1/2" | 2 | the top slopes |
| End siding halves | `T111-19/32` | 77-1/2" | 1 | one sheet ripped down the middle; the tops slope |
| Corner board | `PINE-1x4` | 93-1/2" | 4 |  |
| Corner board | `PINE-1x4` | 69-1/2" | 2 |  |
| Corner board | `PINE-1x4` | 69" | 2 |  |
| Roost | `SPF-2x4` | 65" | 2 | broad face up |
| Roost cleat | `SPF-2x4` | 35" | 2 |  |
| Rafter | `SPF-2x4` | 93-1/8" | 5 |  |
| Fly rafter | `SPF-2x4` | 93-1/8" | 2 |  |
| Overhang block | `SPF-2x4` | 9-3/4" | 3 |  |
| Fascia | `PINE-1x4` | 60" | 2 |  |
| Fascia | `PINE-1x4` | 54" | 2 |  |
| Rake board | `PINE-1x4` | 93-1/8" | 2 |  |

Offcut share by stock: `PT-4x4` 0%, `PT-2x4` 7%, `SPF-2x4` 8%, `PINE-1x4` 12%, `SPF-2x3` 10%, `T111-19/32` 6%, `PINE-1x2` 24%.

## 22. How the Modern works

Nobody qualified in structures has checked any of this, and no unit has been built from it.

- **The coop** is 6 ft wide and 8 ft deep, on three pressure-treated 4x4 skids that sit on nine pavers. There is no concrete.
- **The roof** has one slope, 4:12, that falls from the right side to the left. Whole 8 ft metal panels cover it, so none of them are cut. It reaches about 8" past the walls at the sides, 12" past the front and 6" past the back.
- **Why 6 ft wide.** The floor, the narrow end pieces of siding and the 8 ft roof panels all come out of whole sheets.
- **The rafters** are 2x4s, 24" apart, notched to sit flat on both side walls. They cross about 5 ft 5 in between the walls. **Check them against the snow load where the coop will stand.**
- **The doorway** is 28-1/2" x 72" from the floor, at the tall end of the front. Its doubled 2x4 header sits just under the sloping top plate, and that is what sets the height of the roof.
- **Headroom** is 6 ft or more over the right two thirds of the floor, and about 5 ft 5 in at the low wall.
- **The long window** is a fixed 10x35 shed transom window, up under the top plate. A listing for that size gives a 10-1/4" x 35-1/4" opening and 11-1/2" x 36-1/2" over the flange. **Measure the window you buy before framing the opening.** Its doubled header stands on jacks on top of the nest header, and always comes with this coop.
- **The other windows** open: one on the low side and one in the back.
- **The door** has a 2x3 frame and 1x4s around its edge, without an X. The sheet of siding screwed to the frame keeps it square.
- **The nest box** is the same as Farmhouse's, on the tall side. Its lid takes one more 8 ft panel.
- **Siding** takes seven sheets: two for each side, one for each end, and one ripped down the middle for the low 2 ft of both ends.
- **Air** comes in under the eaves through mesh, all along both sides.
- **The ramp** hinges to a block screwed to the wall under the chicken door. There is no skirt board to hang it from, as there is on Garden cottage.
- **The run** goes behind the coop, as wide as it and under the same roof. It is 8, 12 or 16 ft long, measured from the framing of the coop's back wall to the outside of its far end. Its low side is about 6 ft 2 in tall and its high side 8 ft 1 in.
- **With a run**, the chicken door moves from the left side to the low end of the back wall, so the ramp is out of the way of the tall side, where you walk. Mesh behind the skids closes off the space under the coop, which is not part of the run.
- **The run's rafters** are the coop's, 24" apart all the way back. They cross the same distance and sit on a plate on each side, so there are no posts inside the run. **They need the same check against the snow load.**
- **The run's gate** is in the far end, 36" x 73", at the tall side. It is framed like the coop's door, under a sloping top plate. The run's side plates, longer than a board on the two long runs, are joined in the middle of a panel.
- **Roof plywood** with a run takes 6, 7 or 8 sheets, nest box parts and ramp included. No layout with joints on rafters needs fewer. Its joints and the fascia's are on rafters.
- **Ground anchors**: 4 for the coop, 2 more for an 8 ft run and 4 more for the longer ones.
- **Hardware cloth** with a run: each side panel's height, one full strip and one half strip up to the roof at the far end, the gate, a strip behind the skids, and a 24" apron around the run's three open sides. Its cuts are in [section 25](#25-modern--matching-12-ft-run-cut-list).


## 23. A-frame cut list

| Part | Material | Length | Qty | Note |
|---|---|---:|---:|---|
| Leg | `PT-4x4` | 18-1/2" | 6 |  |
| Leg brace | `PT-2x4` | 16" | 8 | 45° both ends |
| Deck rim | `PT-2x4` | 72" | 2 |  |
| Deck joist | `PT-2x4` | 57" | 5 |  |
| Deck block | `PT-2x4` | 14-3/4" | 1 |  |
| Deck block | `PT-2x4` | 15" | 1 |  |
| Deck block | `PT-2x4` | 17-3/4" | 1 |  |
| Deck block | `PT-2x4` | 17" | 1 |  |
| End plate | `SPF-2x3` | 67-1/2" | 2 |  |
| End stud, at the siding joint | `SPF-2x3` | 21" | 4 | 63° top, along the rafter |
| End stud, long | `SPF-2x3` | 55-1/2" | 2 | 63° top, along the rafter |
| End crosspiece | `SPF-2x3` | 12" | 6 |  |
| End stud, beside the nests | `SPF-2x3` | 37" | 2 | 63° top, along the rafter |
| Nest crosspiece | `SPF-2x3` | 30-7/16" | 2 |  |
| End stud, over the nests | `SPF-2x3` | 39" | 2 | 63° top, along the rafter |
| Window trim | `PINE-1x2` | 13-1/2" | 2 |  |
| Window trim | `PINE-1x2` | 16-1/2" | 2 |  |
| Nest lip | `PINE-1x4` | 30-7/16" | 1 |  |
| Nest frame rail | `SPF-2x3` | 30-7/16" | 2 |  |
| Nest frame arm | `SPF-2x3` | 11" | 2 |  |
| Nest cleat | `SPF-2x3` | 5-3/4" | 2 |  |
| Nest box end pair | `T111-19/32` | 20-3/4" | 1 | top slopes from 12 in to 8 in above the nest floor |
| Nest box front | `T111-19/32` | 16-1/2" | 1 |  |
| Nest hinge board | `PINE-1x4` | 31-5/8" | 1 |  |
| Nest box trim | `PINE-1x4` | 16-1/2" | 2 |  |
| Nest box trim | `PINE-1x4` | 24-5/8" | 2 |  |
| End siding | `T111-19/32` | 79-9/16" | 2 | comes to a point, notched for the ridge board |
| End siding corners | `T111-19/32` | 33-1/16" | 1 | all four from one piece |
| Porch rim | `PT-2x4` | 60" | 2 |  |
| Porch joist | `PT-2x4` | 15-3/4" | 3 |  |
| Porch board | `PT-2x4` | 60" | 5 |  |
| Porch leg | `PT-4x4` | 17-11/16" | 2 |  |
| Ramp cleat | `PINE-1x4` | 12" | 3 | ramp board from nest-box plywood |
| Roost | `SPF-2x4` | 46" | 2 | broad face up |
| Roost leg | `SPF-2x3` | 21" | 4 |  |
| Ridge board | `SPF-2x6` | 70-1/2" | 1 |  |
| Rafter | `SPF-2x4` | 91-1/4" | 8 | 63° at the ridge |
| Fly rafter | `SPF-2x4` | 91-1/4" | 4 | 63° at the ridge |
| Rake board | `PINE-1x4` | 92-15/16" | 4 | 63° at the ridge |
| Fascia | `PINE-1x4` | 72" | 1 |  |
| Fascia | `PINE-1x4` | 15-3/8" | 1 |  |
| Fascia | `PINE-1x4` | 12-3/8" | 1 |  |
| Litter board | `SPF-2x4` | 18" | 3 |  |
| Litter board | `SPF-2x4` | 4-7/8" | 2 |  |
| Litter board | `SPF-2x4` | 44-1/4" | 1 |  |
| Short rafter | `SPF-2x4` | 29-3/8" | 1 | 63° at the ridge, square at the hatch |
| Hatch crosspiece | `SPF-2x4` | 44-1/4" | 2 |  |
| Hatch stop | `PINE-1x2` | 47-7/8" | 2 |  |
| Hatch rib | `SPF-2x3` | 41-1/4" | 4 |  |
| Hatch edge board | `PINE-1x4` | 44" | 1 |  |

Offcut share by stock: `PT-4x4` 23%, `PT-2x4` 19%, `SPF-2x3` 9%, `PINE-1x2` 19%, `PINE-1x4` 9%, `T111-19/32` 20%, `SPF-2x4` 8%, `SPF-2x6` 27%.

## 24. How the A-frame works

Nobody qualified in structures has checked any of this, and no unit has been built from it.

- **The floor** is 6 ft wide and 5 ft deep, on six short legs and pavers. A porch 19 in deep stands in front on two more. There is no concrete.
- **The roof** rises 2 for every 1 across (63°). Whole 8 ft metal panels cover each side, and the rafters come from 8 ft boards. They are notched to sit on the edge of the floor and hang past it.
- **Cutting the ridge ends.** 63° is more than a miter saw turns. Mark the line and cut it with a circular saw.
- **The end walls** hold up nothing, so they are framed with 2x3s. A full sheet of siding covers the middle of each, and the four triangles beside them come from one more piece.
- **Flock.** The roof comes down to the floor, so only floor with at least 9 in of headroom counts. That is 25 of the 30 sq ft, for 5 hens, or 6 at most.
- **Roosts** are two 46 in bars from side to side, one near the front and one near the back. Each stands on its own legs, so it lifts out through the hatch.
- **The square window** is a 13-1/2" piece of 1/4 in clear acrylic, screwed over a 12" opening with caulk behind it. Its trim starts more than twice as high as the top of the chicken door, so the door clears it when it is all the way up. Drill the acrylic with oversized holes, because it grows in the sun.
- **The nest box** is the same kind as Farmhouse's, with two boxes. Opened to 70°, its lid still clears the edges of the roof by 3-3/4" on each side. **Fit a chain that stops it there,** because the gap shrinks to 1-1/4" just past that.
- **Air** comes in through mesh along both sides of the floor and leaves through a louvered vent high in the back.
- **No shingles.** Shingle makers want extra nails and cement above about 21:12, and shingles would add weight to the hatch.

### The hatch

- Changed on 2026-12-31 at the owner's request. It used to lie on a raised frame, on top of the roof. Now it lies in the roof, level with it.
- The opening is 44-1/4" wide and about 55" down the slope, on the right side. One sheet of plywood fits in it, with a 1/8" gap all around.
- **Closing.** The hatch closes on foam strip, on 1x2 stops screwed to the inside of the rafters and on the crosspiece at the bottom.
- **Sides.** The hatch's panels are 50" wide and lap 2" over the panels beside them, like every other joint in the roof. There is no butyl tape in those two laps, so the hatch can lift.
- **Top edge.** A 10" rubber strip starts 4" under the panels above, crosses the hinges and lies on top of the hatch's own panels.
- **Bottom edge.** The hatch runs past the low edge of the roof, so there is no seam there. A crosspiece against the floor's rim keeps animals out behind it.
- **Weight.** About 55 lb by adding up its parts. Choose gas struts for the weight you measure, and use a prop as well when you lean in, because struts lose pressure with age and cold.
- **Panels.** The right side takes four: one cut in three for above the hatch, two for the hatch, and one ripped in two for beside it. The nest lid comes from the hatch's offcuts.
- **There is no run yet.**


## 25. Modern + matching 12 ft run cut list

| Part | Material | Length | Qty | Note |
|---|---|---:|---:|---|
| Skid | `PT-4x4` | 96" | 3 |  |
| Deck rim | `PT-2x4` | 96" | 2 |  |
| Deck joist | `PT-2x4` | 69" | 5 |  |
| Deck block | `PT-2x4` | 21-3/4" | 2 |  |
| Deck block | `PT-2x4` | 22-1/2" | 2 |  |
| Low wall plate | `SPF-2x4` | 96" | 2 |  |
| Low wall stud | `SPF-2x4` | 63-3/8" | 5 |  |
| High wall plate | `SPF-2x4` | 96" | 2 |  |
| High wall stud | `SPF-2x4` | 86-1/4" | 2 |  |
| Side stud | `SPF-2x4` | 86-1/4" | 2 |  |
| Nest jack | `SPF-2x4` | 18" | 2 |  |
| Nest header | `SPF-2x4` | 48-15/16" | 2 |  |
| Nest sill | `SPF-2x4` | 45-15/16" | 1 |  |
| Nest lip | `PINE-1x4` | 45-15/16" | 1 |  |
| Nest frame rail | `SPF-2x3` | 45-15/16" | 2 |  |
| Nest frame arm | `SPF-2x3` | 11" | 2 |  |
| Nest cleat | `SPF-2x3` | 8-3/4" | 2 |  |
| Nest box end pair | `T111-19/32` | 23-3/4" | 1 | top slopes from 12 in to 8 in above the nest floor |
| Nest box front | `T111-19/32` | 19-1/2" | 1 |  |
| Nest hinge board | `PINE-1x4` | 47-1/8" | 1 |  |
| Nest box trim | `PINE-1x4` | 19-1/2" | 2 |  |
| Nest box trim | `PINE-1x4` | 40-1/8" | 2 |  |
| Long window header | `SPF-2x4` | 48-15/16" | 2 |  |
| Long window jack | `SPF-2x4` | 61-1/4" | 2 |  |
| Long window sill | `SPF-2x4` | 45-15/16" | 1 |  |
| Long window cripple | `SPF-2x4` | 49-1/2" | 1 |  |
| Long window side | `SPF-2x4` | 10-1/4" | 2 |  |
| Window trim | `PINE-1x2` | 11-1/2" | 2 |  |
| Window trim | `PINE-1x2` | 39-1/2" | 2 |  |
| Front bottom plate | `SPF-2x4` | 33-1/2" | 1 |  |
| Front bottom plate | `SPF-2x4` | 3" | 1 |  |
| Back bottom plate | `SPF-2x4` | 65" | 1 |  |
| End top plate | `SPF-2x4` | 68-1/2" | 2 | 18° ends |
| End stud, low corner | `SPF-2x4` | 63-13/16" | 2 | 18° top |
| End stud, at the siding joint | `SPF-2x4` | 70-3/8" | 2 | 18° top |
| End stud, middle | `SPF-2x4` | 78-3/8" | 1 | 18° top |
| End stud, high corner | `SPF-2x4` | 85" | 2 | 18° top |
| Door stud | `SPF-2x4` | 74" | 1 | 18° top |
| Door jack | `SPF-2x4` | 70-1/2" | 2 |  |
| Door header | `SPF-2x4` | 31-1/2" | 2 |  |
| Door cripple | `SPF-2x4` | 5-1/2" | 1 | 18° top |
| Window block | `SPF-2x4` | 22-1/2" | 4 |  |
| Window side | `SPF-2x4` | 23-1/4" | 4 |  |
| Window trim | `PINE-1x2` | 24-1/2" | 4 |  |
| Window trim | `PINE-1x2` | 22-1/2" | 4 |  |
| Pop door block | `SPF-2x4` | 18-1/4" | 2 |  |
| Ramp cleat | `PINE-1x4` | 12" | 2 | ramp board from nest-box plywood |
| Ramp block | `PINE-1x4` | 12" | 1 |  |
| Door stile | `SPF-2x3` | 71-1/2" | 2 |  |
| Door rail | `SPF-2x3` | 23" | 3 |  |
| Barn door stile | `PINE-1x4` | 73-1/2" | 2 |  |
| Barn door rail | `PINE-1x4` | 23" | 2 |  |
| Door trim | `PINE-1x4` | 77" | 2 |  |
| Door trim | `PINE-1x4` | 37" | 1 |  |
| Low side siding | `T111-19/32` | 69-1/4" | 2 |  |
| High side siding | `T111-19/32` | 93-1/2" | 2 |  |
| End siding | `T111-19/32` | 93-1/2" | 2 | the top slopes |
| End siding halves | `T111-19/32` | 77-1/2" | 1 | one sheet ripped down the middle; the tops slope |
| Corner board | `PINE-1x4` | 93-1/2" | 4 |  |
| Corner board | `PINE-1x4` | 69-1/2" | 2 |  |
| Corner board | `PINE-1x4` | 69" | 2 |  |
| Roost | `SPF-2x4` | 65" | 2 | broad face up |
| Roost cleat | `SPF-2x4` | 35" | 2 |  |
| Rafter | `SPF-2x4` | 93-1/8" | 11 |  |
| Fly rafter | `SPF-2x4` | 93-1/8" | 2 |  |
| Overhang block | `SPF-2x4` | 9-3/4" | 3 |  |
| Fascia | `PINE-1x4` | 84" | 2 |  |
| Fascia | `PINE-1x4` | 95-1/4" | 2 |  |
| Fascia | `PINE-1x4` | 78-3/4" | 2 |  |
| Rake board | `PINE-1x4` | 93-1/8" | 2 |  |
| Run side rail | `PT-2x4` | 47-1/2" | 12 |  |
| Run side upright | `PT-2x4` | 69-5/8" | 6 |  |
| Run side mid rail | `PT-2x4` | 44-1/2" | 6 |  |
| Run side upright | `PT-2x4` | 92-7/16" | 6 |  |
| Run top plate | `PT-2x4` | 71-5/16" | 4 |  |
| Run end rail | `PT-2x4` | 65" | 1 |  |
| Run end top plate | `PT-2x4` | 68-1/2" | 1 | 18° ends |
| Run end upright, low corner | `PT-2x4` | 71-1/2" | 1 | 18° top |
| Run end upright, high corner | `PT-2x4` | 92-11/16" | 1 | 18° top |
| Gate stud | `PT-2x4` | 79" | 1 | 18° top |
| Gate jack | `PT-2x4` | 73-1/2" | 2 |  |
| Gate header | `PT-2x4` | 39-1/2" | 2 |  |
| Gate cripple | `PT-2x4` | 8-7/8" | 1 | 18° top |
| Run end mid rail | `PT-2x4` | 21" | 1 |  |
| Gate stile | `PT-2x4` | 73" | 2 |  |
| Gate rail | `PT-2x4` | 29" | 2 |  |
| Gate brace | `PT-2x4` | 72-1/16" | 1 | corner to corner |

Offcut share by stock: `PT-4x4` 0%, `PT-2x4` 14%, `SPF-2x4` 7%, `PINE-1x4` 10%, `SPF-2x3` 10%, `T111-19/32` 6%, `PINE-1x2` 24%.

## 26. Garden cottage + long window and vent cut list

| Part | Material | Length | Qty | Note |
|---|---|---:|---:|---|
| Skid | `PT-4x4` | 96" | 3 |  |
| Deck rim | `PT-2x4` | 96" | 2 |  |
| Deck joist | `PT-2x4` | 77" | 5 |  |
| Deck block | `PT-2x4` | 21-3/4" | 2 |  |
| Deck block | `PT-2x4` | 22-1/2" | 2 |  |
| Side plate | `SPF-2x4` | 96" | 4 |  |
| Side stud | `SPF-2x4` | 56" | 9 |  |
| Nest jack | `SPF-2x4` | 18" | 2 |  |
| Nest header | `SPF-2x4` | 48-15/16" | 2 |  |
| Nest sill | `SPF-2x4` | 45-15/16" | 1 |  |
| Long window header | `SPF-2x4` | 48-15/16" | 2 |  |
| Long window jack | `SPF-2x4` | 31" | 2 |  |
| Long window sill | `SPF-2x4` | 45-15/16" | 1 |  |
| Long window cripple | `SPF-2x4` | 19-1/4" | 1 |  |
| Long window side | `SPF-2x4` | 10-1/4" | 2 |  |
| Window trim | `PINE-1x2` | 11-1/2" | 2 |  |
| Window trim | `PINE-1x2` | 39-1/2" | 2 |  |
| Nest lip | `PINE-1x4` | 45-15/16" | 1 |  |
| Nest frame rail | `SPF-2x3` | 45-15/16" | 2 |  |
| Nest frame arm | `SPF-2x3` | 11" | 2 |  |
| Nest cleat | `SPF-2x3` | 8-3/4" | 2 |  |
| Nest box end pair | `T111-19/32` | 23-3/4" | 1 | top slopes from 12 in to 8 in above the nest floor |
| Nest box front | `T111-19/32` | 19-1/2" | 1 |  |
| Nest hinge board | `PINE-1x4` | 47-1/8" | 1 |  |
| Nest box trim | `PINE-1x4` | 19-1/2" | 2 |  |
| Nest box trim | `PINE-1x4` | 40-1/8" | 2 |  |
| Front bottom plate | `SPF-2x4` | 22-1/4" | 2 |  |
| Front top plate | `SPF-2x4` | 19-1/4" | 2 |  |
| Door stud | `SPF-2x4` | 74-9/16" | 2 | 37° top |
| Door jack | `SPF-2x4` | 70-1/2" | 2 |  |
| Door header | `SPF-2x4` | 31-1/2" | 2 |  |
| Ridge post | `SPF-2x4` | 10-11/16" | 1 |  |
| Ridge post | `SPF-2x4` | 4-3/16" | 1 |  |
| Vent jack | `SPF-2x4` | 19-1/2" | 2 |  |
| Vent header | `SPF-2x4` | 15" | 2 |  |
| Vent sill | `SPF-2x4` | 12" | 1 |  |
| Back plate | `SPF-2x4` | 73" | 2 |  |
| End stud | `SPF-2x4` | 56" | 8 |  |
| Gable stud | `SPF-2x4` | 11-7/16" | 2 | 37° top |
| Window block | `SPF-2x4` | 22-1/2" | 2 |  |
| Window block | `SPF-2x4` | 20-1/2" | 4 |  |
| Window block | `SPF-2x4` | 17-3/4" | 4 |  |
| Window side | `SPF-2x4` | 18-1/4" | 10 |  |
| Window trim | `PINE-1x2` | 19-1/2" | 10 |  |
| Window trim | `PINE-1x2` | 16-1/2" | 10 |  |
| Pop door block | `SPF-2x4` | 21-3/4" | 2 |  |
| Ramp cleat | `PINE-1x4` | 12" | 2 | ramp board from nest-box plywood |
| Door stile | `SPF-2x3` | 71-1/2" | 2 |  |
| Door rail | `SPF-2x3` | 23" | 3 |  |
| Barn door stile | `PINE-1x4` | 73-1/2" | 2 |  |
| Barn door rail | `PINE-1x4` | 23" | 3 |  |
| Barn door brace | `PINE-1x4` | 35-1/16" | 1 | corner to corner |
| Barn door short brace | `PINE-1x4` | 16" | 2 | cut to meet the long brace |
| Door trim | `PINE-1x4` | 73-1/2" | 2 |  |
| Door trim | `PINE-1x4` | 37" | 1 |  |
| Side siding | `T111-19/32` | 63-1/4" | 4 |  |
| Front siding, middle | `T111-19/32` | 95-15/16" | 1 | comes to a point, notched for the ridge board |
| Front siding sides | `T111-19/32` | 84-1/8" | 1 | both from one sheet; the tops slope |
| Back siding, middle | `T111-19/32` | 95-15/16" | 1 | comes to a point, notched for the ridge board |
| Back siding sides | `T111-19/32` | 78-1/2" | 1 | both from one sheet; the tops slope |
| Corner trim | `PINE-1x4` | 65-1/4" | 4 |  |
| Corner trim | `PINE-1x4` | 61-1/8" | 4 |  |
| Skirt board | `PINE-1x4` | 75-11/16" | 2 |  |
| Skirt board | `PINE-1x4` | 90-3/16" | 1 |  |
| Skirt board | `PINE-1x4` | 21-1/2" | 2 |  |
| Roost | `SPF-2x4` | 73" | 2 | broad face up |
| Roost cleat | `SPF-2x4` | 35" | 2 |  |
| Rafter | `SPF-2x4` | 56-9/16" | 10 | 37° at the ridge |
| Fly rafter | `SPF-2x4` | 56-9/16" | 4 | 37° at the ridge |
| Ridge board | `SPF-2x6` | 112-1/2" | 1 |  |
| Fascia | `PINE-1x4` | 60" | 2 |  |
| Fascia | `PINE-1x4` | 54" | 2 |  |
| Rake board | `PINE-1x4` | 57-1/2" | 4 | 37° at the ridge |

Offcut share by stock: `PT-4x4` 0%, `PT-2x4` 13%, `SPF-2x4` 14%, `PINE-1x2` 3%, `PINE-1x4` 15%, `SPF-2x3` 10%, `T111-19/32` 15%, `SPF-2x6` 6%.

## 27. Garden cottage's long window and vent

Each can be had without the other.

- **The long window** is the fixed 10x35 one that Modern has, over the nest box and framed the same way: a doubled header tight under the top plate, on jacks that stand on the nest box's header. It takes the place of the short stud there.
- **The windows beside it** drop 5/8", so the tops of all three openings line up. Their parts stay the same.
- **The vent** is the 12 in louvered one that A-frame and Loft have, in the back peak. Its opening starts 7-1/2" above the top plate. There is no room for one in front, above the door.
- **The ridge** used to come down on the back wall's middle stud, through the ridge post. With a vent, the post stands on a doubled 2x4 header over the opening. A jack carries each end of it, and each jack stands right over a full stud, so two studs take the place of the middle one. **This needs the same check as the ridge.**
- **With a run**, the vent opens under the run's roof, and the chicken door moves 3-3/8" to the left, to stay in the middle of its bay.


## 27. Porch coop + matching 12 ft run cut list

| Part | Material | Length | Qty | Note |
|---|---|---:|---:|---|
| Skid | `PT-4x4` | 96" | 3 |  |
| Deck rim | `PT-2x4` | 96" | 2 |  |
| Deck joist | `PT-2x4` | 77" | 5 |  |
| Deck block | `PT-2x4` | 21-3/4" | 2 |  |
| Deck block | `PT-2x4` | 22-1/2" | 2 |  |
| Side plate | `SPF-2x4` | 96" | 4 |  |
| Side stud | `SPF-2x4` | 74" | 9 |  |
| Nest jack | `SPF-2x4` | 18" | 2 |  |
| Nest header | `SPF-2x4` | 48-15/16" | 2 |  |
| Nest sill | `SPF-2x4` | 45-15/16" | 1 |  |
| Long window header | `SPF-2x4` | 48-15/16" | 2 |  |
| Long window jack | `SPF-2x4` | 49" | 2 |  |
| Long window sill | `SPF-2x4` | 45-15/16" | 1 |  |
| Long window cripple | `SPF-2x4` | 37-1/4" | 1 |  |
| Long window side | `SPF-2x4` | 10-1/4" | 2 |  |
| Window trim | `PINE-1x2` | 11-1/2" | 2 |  |
| Window trim | `PINE-1x2` | 39-1/2" | 2 |  |
| Nest lip | `PINE-1x4` | 45-15/16" | 1 |  |
| Nest frame rail | `SPF-2x3` | 45-15/16" | 2 |  |
| Nest frame arm | `SPF-2x3` | 11" | 2 |  |
| Nest cleat | `SPF-2x3` | 8-3/4" | 2 |  |
| Nest box end pair | `T111-19/32` | 23-3/4" | 1 | top slopes from 12 in to 8 in above the nest floor |
| Nest box front | `T111-19/32` | 19-1/2" | 1 |  |
| Nest hinge board | `PINE-1x4` | 47-1/8" | 1 |  |
| Nest box trim | `PINE-1x4` | 19-1/2" | 2 |  |
| Nest box trim | `PINE-1x4` | 40-1/8" | 2 |  |
| Front bottom plate | `SPF-2x4` | 22-1/4" | 2 |  |
| End top plate | `SPF-2x4` | 73" | 2 |  |
| Back bottom plate | `SPF-2x4` | 73" | 1 |  |
| End stud | `SPF-2x4` | 74" | 8 |  |
| Door stud | `SPF-2x4` | 74" | 2 |  |
| Door jack | `SPF-2x4` | 70-1/2" | 2 |  |
| Door header | `SPF-2x4` | 31-1/2" | 2 |  |
| Gable stud | `SPF-2x4` | 11-7/16" | 4 | 37° top |
| Ridge post | `SPF-2x4` | 27-3/16" | 1 |  |
| Ridge post | `SPF-2x4` | 4-3/16" | 1 |  |
| Vent jack | `SPF-2x4` | 19-1/2" | 2 |  |
| Vent header | `SPF-2x4` | 15" | 2 |  |
| Vent sill | `SPF-2x4` | 12" | 1 |  |
| Window block | `SPF-2x4` | 17-3/4" | 4 |  |
| Window block | `SPF-2x4` | 22-1/2" | 2 |  |
| Window side | `SPF-2x4` | 18-1/4" | 6 |  |
| Window trim | `PINE-1x2` | 19-1/2" | 6 |  |
| Window trim | `PINE-1x2` | 16-1/2" | 6 |  |
| Pop door block | `SPF-2x4` | 15-3/4" | 2 |  |
| Ramp cleat | `PINE-1x4` | 12" | 2 | ramp board from nest-box plywood |
| Door stile | `SPF-2x3` | 71-1/2" | 2 |  |
| Door rail | `SPF-2x3` | 23" | 3 |  |
| Barn door stile | `PINE-1x4` | 73-1/2" | 2 |  |
| Barn door rail | `PINE-1x4` | 23" | 3 |  |
| Barn door brace | `PINE-1x4` | 35-1/16" | 1 | corner to corner |
| Barn door short brace | `PINE-1x4` | 16" | 2 | cut to meet the long brace |
| Door trim | `PINE-1x4` | 73-1/2" | 2 |  |
| Door trim | `PINE-1x4` | 37" | 1 |  |
| Side siding | `T111-19/32` | 81-1/4" | 4 |  |
| Front siding, middle | `T111-19/32` | 81-1/4" | 1 |  |
| Front siding sides | `T111-19/32` | 81-1/4" | 1 | both from one sheet |
| Back siding, middle | `T111-19/32` | 81-1/4" | 1 |  |
| Back siding sides | `T111-19/32` | 81-1/4" | 1 | both from one sheet |
| Peak siding | `T111-19/32` | 32-11/16" | 2 | comes to a point, notched for the ridge board |
| Peak siding corners | `T111-19/32` | 18-5/8" | 1 | all four from one piece; the tops slope |
| Band board | `PINE-1x4` | 75-11/16" | 2 |  |
| Corner trim | `PINE-1x4` | 83-1/4" | 4 |  |
| Corner trim | `PINE-1x4` | 79-1/8" | 4 |  |
| Skirt board | `PINE-1x4` | 75-11/16" | 2 |  |
| Skirt board | `PINE-1x4` | 90-3/16" | 1 |  |
| Skirt board | `PINE-1x4` | 21-1/2" | 2 |  |
| Roost | `SPF-2x4` | 73" | 2 | broad face up |
| Roost cleat | `SPF-2x4` | 35" | 2 |  |
| Porch post | `PT-4x4` | 81-3/16" | 4 |  |
| Porch front beam | `PT-4x4` | 80" | 1 |  |
| Porch side beam | `PT-4x4` | 43-1/8" | 2 |  |
| Porch ridge post | `PT-4x4` | 27-3/16" | 1 |  |
| Porch brace | `PT-2x4` | 18" | 6 | 45° both ends |
| Porch sleeper | `PT-4x4` | 46-1/8" | 3 |  |
| Porch board | `PT-2x4` | 73" | 12 |  |
| Rafter | `SPF-2x4` | 56-9/16" | 26 | 37° at the ridge |
| Fly rafter | `SPF-2x4` | 56-9/16" | 4 | 37° at the ridge |
| Ridge board | `SPF-2x6` | 55" | 1 |  |
| Ridge board | `SPF-2x6` | 92-1/2" | 1 |  |
| Ridge board | `SPF-2x6` | 72-7/8" | 1 |  |
| Ridge board | `SPF-2x6` | 78-1/8" | 1 |  |
| Fascia | `PINE-1x4` | 78" | 2 |  |
| Fascia | `PINE-1x4` | 95-1/4" | 2 |  |
| Fascia | `PINE-1x4` | 96" | 2 |  |
| Fascia | `PINE-1x4` | 30-3/4" | 2 |  |
| Rake board | `PINE-1x4` | 57-1/2" | 4 | 37° at the ridge |
| Run side rail | `PT-2x4` | 47-1/2" | 12 |  |
| Run side upright | `PT-2x4` | 80-3/16" | 12 |  |
| Run side mid rail | `PT-2x4` | 44-1/2" | 6 |  |
| Run top plate | `PT-2x4` | 71-5/16" | 4 |  |
| Run end rail | `PT-2x4` | 73" | 2 |  |
| Run end upright | `PT-2x4` | 81-11/16" | 2 |  |
| Gate stud | `PT-2x4` | 81-11/16" | 2 |  |
| Gate jack | `PT-2x4` | 73-1/2" | 2 |  |
| Run end mid rail | `PT-2x4` | 13-3/4" | 2 |  |
| Gate header | `PT-2x4` | 39-1/2" | 2 |  |
| Gate cripple | `PT-2x4` | 4-11/16" | 1 |  |
| Run end post | `PT-2x4` | 27-3/16" | 1 |  |
| Run ridge post | `PT-4x4` | 111-7/8" | 1 |  |
| Gate stile | `PT-2x4` | 73" | 2 |  |
| Gate rail | `PT-2x4` | 29" | 2 |  |
| Gate brace | `PT-2x4` | 72-1/16" | 1 | corner to corner |

Offcut share by stock: `PT-4x4` 10%, `PT-2x4` 13%, `SPF-2x4` 20%, `PINE-1x2` 17%, `PINE-1x4` 9%, `SPF-2x3` 10%, `T111-19/32` 19%, `SPF-2x6` 22%.

## 29. How the Porch coop works

Nobody qualified in structures has checked any of this, and no unit has been built from it.

- **The coop** is 6 ft 8 in wide and 8 ft deep, on skids, like Garden cottage, whose floor, side walls, roof, nest box, run and door it shares. The differences are below.
- **Taller walls.** The side walls are 77" above the floor, 18" more than Garden cottage's. That puts the porch's front beam at 6 ft 9-1/4" above the ground, and the top of the door right under the front wall's top plate.
- **Siding.** A sheet is 8 ft, and the peaks are higher than that. So the front and back have three sheets up to the top plate and three more pieces above it. Z-flashing goes over the lower sheets, 1/8" below the upper ones, and a 1x4 covers the joint. The four corner pieces of both peaks come from one piece of siding.
- **The porch** is 4 ft deep. Four 4x4 posts stand on pavers: two in front, two against the coop. 4x4 beams lie on them, level with the side walls, and the rafters are notched over them as they are over the walls. Six 45° braces stiffen the corners. Pressure-treated 2x4s lie across three 4x4s for its floor, one step below the door.
- **No concrete.** The porch is held against wind by two ground anchors of its own, one at each front post.
- **The ridge** is a 2x6 on posts, as on Garden cottage. In front it stands on a 4x4 in the middle of the porch beam. That beam spans 73" between the posts and carries the ridge's load at its middle. **Have this checked with the ridge.**
- **The roof** covers all of it, 60" down each slope, so 10 ft panels are cut in half. It reaches 6" past the porch beam and the back.
- **The long window and the vent** come with it. They are framed as in [section 27](#27-garden-cottages-long-window-and-vent).
- **The run** is as tall as the coop. The end's top rail goes right across, above the gate. In a run longer than 8 ft a 4x4 from a 10 ft board holds up the ridge halfway.
- **No cupola.** The concept had one. It would be decoration and another place for the roof to leak, and the vent does its job.

