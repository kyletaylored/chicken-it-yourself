# Reference take-off

Companion to [PRD.md](PRD.md). These are the expected engine outputs for the default configuration of each launch model, and the source for the golden tests in PRD section 13.

- Calculated from the rules in PRD sections 6 to 8, using the seed prices in PRD section 9. **No unit has been built from these tables yet.** Treat them as a consistent paper design to test against, then correct both the rules and these tables after the first physical build.
- **Revised 2026-12-29** after modeling the Cottage in 3D. Back wall studs on Bantam, Cottage and Homestead are 7/8" longer, so the rafters sit on a full seat at the back instead of one edge. Window trim is now two 21-3/4" boards per window, top and bottom: side boards ran into the corner trim, and the window flange covers the sides. The other models have not been modeled yet, so expect more corrections in M4.
- Lengths are finished cut lengths, long point to long point, rounded down to 1/16". "Qty" is per coop.
- Default configuration: metal roof, vinyl floor, 18x23 sliding windows (2 on Cottage and Homestead, 1 on Bantam and Breezeway), no add-on run.
- Dollar figures are the materials subtotal only: before contingency, sales tax, delivery and labor.
- "HC feet" is linear feet of 48"-wide hardware cloth needed before rounding up to rolls.
- Sheet-cut nest box parts and the ramp board come from the 15/32 plywood and are bought by area (PRD section 8.3), so they are not itemized as cuts here.

## 1. Totals by configuration

| Configuration | Metal | Shingle | PVC | Metal, bare floor | Lumber, trim and siding pieces | HC feet |
|---|---:|---:|---:|---:|---:|---:|
| Bantam | 1109.86 | 1103.80 | 992.66 | 1061.86 | 97 | 43.9 |
| Cottage | 1125.74 | 1119.68 | 1008.54 | 1047.74 | 92 | 4.0 |
| Cottage + attached 8x8 run | 1573.24 | 1567.18 | 1456.04 | 1495.24 | 136 | 78.7 |
| Cottage + detached 8x8 run | 1595.84 | 1589.78 | 1478.64 | 1517.84 | 140 | 84.0 |
| Breezeway | 1752.45 | 1944.80 | 1689.45 | 1674.45 | 138 | 77.9 |
| Homestead | 1867.59 | 1872.47 | 1654.99 | 1729.59 | 97 | 4.7 |
| Homestead + attached 8x16 run | 2502.29 | 2507.17 | 2289.69 | 2364.29 | 157 | 116.7 |

Cheapest valid Cottage (PVC roof, no windows, bare floor): $798.14 alone, $1245.64 with the attached 8x8 run.

## 2. Shopping list, all configurations (metal roof)

| SKU | Bantam | Cottage | Cottage + attached 8x8 run | Cottage + detached 8x8 run | Breezeway | Homestead | Homestead + attached 8x16 run |
|---|---:|---:|---:|---:|---:|---:|---:|
| `SPF-2x4x8` | 18 | 24 | 24 | 24 | 25 | 36 | 36 |
| `SPF-2x6x8` |  |  |  |  |  | 1 | 1 |
| `SPF-2x6x10` |  |  |  |  | 7 | 7 | 7 |
| `PT-2x4x8` | 17 | 6 | 35 | 39 | 43 | 7 | 54 |
| `PT-4x4x8` | 2 | 2 | 2 | 2 | 2 | 3 | 3 |
| `PINE-1x4x8` | 8 | 9 | 9 | 9 | 8 | 14 | 14 |
| `T111-19/32` | 2 | 3 | 3 | 3 | 5 | 8 | 8 |
| `PLY-23/32` | 0.5 | 1 | 1 | 1 | 1 | 2 | 2 |
| `CDX-15/32` | 3 | 3 | 3 | 3 | 1 | 5 | 5 |
| `HC-24x10` |  | 1 |  |  |  | 1 |  |
| `HC-48x25` |  |  |  |  |  |  | 1 |
| `HC-48x50` | 1 |  |  |  |  |  |  |
| `HC-48x100` |  |  | 1 | 1 | 1 |  | 1 |
| `UNDERLAY` | 1 | 1 | 1 | 1 |  | 1 | 1 |
| `DRIP-10` | 3 | 3 | 3 | 3 |  | 4 | 4 |
| `METAL-26x10` | 3 | 3 | 3 | 3 | 7 | 5 | 5 |
| `RIDGECLOSURE` |  |  |  |  | 2 |  |  |
| `WIN-18x23` | 1 | 2 | 2 | 2 | 1 | 2 | 2 |
| `VINYL-SF` | 20 | 40 | 40 | 40 | 40 | 80 | 80 |
| `VINYL-ADH` | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| `SCREW-3` | 1 | 1 | 2 | 2 | 2 | 2 | 3 |
| `SCREW-158` | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| `SCREW-HC` | 1 | 1 | 2 | 2 | 2 | 1 | 3 |
| `ROOF-FAST` | 1 | 1 | 1 | 1 | 2 | 2 | 2 |
| `TIE` | 10 | 10 | 10 | 10 | 14 | 10 | 10 |
| `HINGE-PR` | 3 | 3 | 4 | 4 | 5 | 4 | 5 |
| `LATCH` | 6 | 6 | 8 | 8 | 8 | 6 | 8 |
| `POPKIT` | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| `CAULK` | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| `STAIN-GAL` | 1 | 1 | 1 | 1 | 1 | 2 | 2 |
| `PAVER` | 8 | 6 | 13 | 14 | 14 | 9 | 19 |

Bantam needs half a sheet of 23/32 plywood. Bill it as 0.5 in the shop packet and round up to 1 for a homeowner shopping list. The totals above use 0.5.

## 3. Shopping list changes by roof material (relative to metal)

| Model | Shingle | PVC |
|---|---|---|
| Bantam | `METAL-26x10` -3, `SHINGLE-BDL` +2 | `CDX-15/32` -2, `UNDERLAY` -1, `DRIP-10` -3, `METAL-26x10` -3, `SPF-2x4x8` -1, `PVC-26x10` +3, `RIDGECLOSURE` +2, `SPF-2x4x10` +4 |
| Cottage | `METAL-26x10` -3, `SHINGLE-BDL` +2 | `CDX-15/32` -2, `UNDERLAY` -1, `DRIP-10` -3, `METAL-26x10` -3, `SPF-2x4x8` -1, `PVC-26x10` +3, `RIDGECLOSURE` +2, `SPF-2x4x10` +4 |
| Breezeway | `CDX-15/32` +5, `METAL-26x10` -7, `RIDGECLOSURE` -2, `ROOF-FAST` -1, `SPF-2x4x8` -10, `SPF-2x6x10` +2, `UNDERLAY` +1, `DRIP-10` +5, `SHINGLE-BDL` +5 | `METAL-26x10` -7, `PVC-26x10` +7 |
| Homestead | `METAL-26x10` -5, `ROOF-FAST` -1, `SHINGLE-BDL` +4 | `CDX-15/32` -4, `UNDERLAY` -1, `DRIP-10` -4, `METAL-26x10` -5, `SPF-2x6x10` -2, `PVC-26x10` +5, `RIDGECLOSURE` +2, `SPF-2x4x10` +6 |

## 4. Bantam cut list

| Part | Material | Length | Qty | Note |
|---|---|---:|---:|---|
| Deck rim | `PT-2x4` | 48" | 2 |  |
| Deck joist | `PT-2x4` | 45" | 3 |  |
| Leg | `PT-4x4` | 31-7/8" | 4 |  |
| Leg brace | `PT-2x4` | 24" | 4 | 45° both ends |
| Front plate | `SPF-2x4` | 48" | 2 |  |
| Front stud | `SPF-2x4` | 49-1/2" | 3 |  |
| Back plate | `SPF-2x4` | 48" | 2 |  |
| Back stud | `SPF-2x4` | 38-3/8" | 3 |  |
| Side bottom plate | `SPF-2x4` | 41" | 2 |  |
| Side top plate | `SPF-2x4` | 42-1/4" | 2 | 14° ends |
| Side stud 1 | `SPF-2x4` | 48-9/16" | 2 | 14° top |
| Side stud 2 | `SPF-2x4` | 43-5/8" | 2 | 14° top |
| Side stud 3 | `SPF-2x4` | 38-11/16" | 2 | 14° top |
| Front siding | `T111-19/32` | 53-15/16" | 1 |  |
| Back siding | `T111-19/32` | 41-15/16" | 1 |  |
| Side siding pair | `T111-19/32` | 96" | 1 | one diagonal cut |
| Access door block | `SPF-2x4` | 21-3/4" | 2 |  |
| Access door batten | `SPF-2x4` | 20-1/4" | 2 | cleats on cut-out siding |
| Window block | `SPF-2x4` | 21-3/4" | 2 |  |
| Pop door block | `SPF-2x4` | 18-1/4" | 2 |  |
| Ramp cleat | `PINE-1x4` | 12" | 5 | ramp board from nest-box plywood |
| Corner trim | `PINE-1x4` | 53-15/16" | 4 |  |
| Corner trim | `PINE-1x4` | 41-15/16" | 4 |  |
| Opening trim | `PINE-1x4` | 21-3/4" | 2 |  |
| Roost | `SPF-2x4` | 41" | 1 |  |
| Nest lip | `PINE-1x4` | 21-3/4" | 1 |  |
| Nest block | `SPF-2x4` | 21-3/4" | 2 |  |
| Rafter | `SPF-2x4` | 59-15/16" | 5 |  |
| Fly rafter | `SPF-2x4` | 59-15/16" | 2 |  |
| Fascia | `PINE-1x4` | 54" | 4 |  |
| Run front rail | `PT-2x4` | 48" | 2 |  |
| Run front upright | `PT-2x4` | 82-1/16" | 2 |  |
| Run front mid rail | `PT-2x4` | 45" | 1 |  |
| Run back rail | `PT-2x4` | 48" | 2 |  |
| Run back upright | `PT-2x4` | 70-1/16" | 2 |  |
| Run back mid rail | `PT-2x4` | 45" | 1 |  |
| Run end rail | `PT-2x4` | 41" | 2 |  |
| Run end upright | `PT-2x4` | 81-1/16" | 2 |  |
| Run end mid rail | `PT-2x4` | 38" | 1 |  |
| Under-coop sill | `PT-2x4` | 45" | 3 |  |
| Gate stile | `PT-2x4` | 66" | 2 |  |
| Gate rail | `PT-2x4` | 19" | 3 |  |

Offcut share by stock: `PT-2x4` 7%, `PT-4x4` 33%, `SPF-2x4` 10%, `T111-19/32` 0%, `PINE-1x4` 5%.

## 5. Cottage cut list

| Part | Material | Length | Qty | Note |
|---|---|---:|---:|---|
| Deck rim | `PT-2x4` | 96" | 2 |  |
| Deck joist | `PT-2x4` | 45" | 5 |  |
| Leg | `PT-4x4` | 31-7/8" | 6 |  |
| Leg brace | `PT-2x4` | 24" | 4 | 45° both ends |
| Front plate | `SPF-2x4` | 96" | 2 |  |
| Front stud | `SPF-2x4` | 49-1/2" | 5 |  |
| Back plate | `SPF-2x4` | 96" | 2 |  |
| Back stud | `SPF-2x4` | 38-3/8" | 5 |  |
| Side bottom plate | `SPF-2x4` | 41" | 2 |  |
| Side top plate | `SPF-2x4` | 42-1/4" | 2 | 14° ends |
| Side stud 1 | `SPF-2x4` | 48-9/16" | 2 | 14° top |
| Side stud 2 | `SPF-2x4` | 43-5/8" | 2 | 14° top |
| Side stud 3 | `SPF-2x4` | 38-11/16" | 2 | 14° top |
| Front siding | `T111-19/32` | 53-15/16" | 2 |  |
| Back siding | `T111-19/32` | 41-15/16" | 2 |  |
| Side siding pair | `T111-19/32` | 96" | 1 | one diagonal cut 53-15/16 → 41-15/16 |
| Access door block | `SPF-2x4` | 22-1/2" | 4 |  |
| Access door batten | `SPF-2x4` | 21" | 4 | cleats on cut-out siding |
| Window block | `SPF-2x4` | 21-3/4" | 4 |  |
| Pop door block | `SPF-2x4` | 18-1/4" | 2 |  |
| Ramp cleat | `PINE-1x4` | 12" | 5 | ramp board from nest-box plywood |
| Corner trim | `PINE-1x4` | 53-15/16" | 4 |  |
| Corner trim | `PINE-1x4` | 41-15/16" | 4 |  |
| Opening trim | `PINE-1x4` | 21-3/4" | 4 |  |
| Roost | `SPF-2x4` | 89" | 1 | broad face up |
| Nest lip | `PINE-1x4` | 22-1/2" | 1 |  |
| Nest block | `SPF-2x4` | 22-1/2" | 2 |  |
| Rafter | `SPF-2x4` | 59-15/16" | 5 |  |
| Fly rafter | `SPF-2x4` | 59-15/16" | 2 |  |
| Fascia | `PINE-1x4` | 54" | 4 |  |

Offcut share by stock: `PT-2x4` 11%, `PT-4x4` 0%, `SPF-2x4` 9%, `T111-19/32` 0%, `PINE-1x4` 11%.

## 6. Breezeway cut list

| Part | Material | Length | Qty | Note |
|---|---|---:|---:|---|
| Front panel rail | `PT-2x4` | 48" | 6 |  |
| Front panel upright | `PT-2x4` | 91-1/2" | 6 |  |
| Front panel mid rail | `PT-2x4` | 45" | 3 |  |
| Back panel rail | `PT-2x4` | 48" | 6 |  |
| Back panel upright | `PT-2x4` | 67-1/2" | 6 |  |
| Back panel mid rail | `PT-2x4` | 45" | 3 |  |
| End panel 1 rail | `PT-2x4` | 44-1/2" | 4 |  |
| End panel 1 mid rail | `PT-2x4` | 41-1/2" | 2 |  |
| End panel 1 upright A | `PT-2x4` | 90-5/8" | 2 |  |
| End panel 1 upright B | `PT-2x4` | 79-7/8" | 2 |  |
| End panel 2 rail | `PT-2x4` | 44-1/2" | 4 |  |
| End panel 2 mid rail | `PT-2x4` | 41-1/2" | 2 |  |
| End panel 2 upright A | `PT-2x4` | 79-1/2" | 2 |  |
| End panel 2 upright B | `PT-2x4` | 68-3/4" | 2 |  |
| Tie plate | `SPF-2x4` | 96" | 2 |  |
| Tie plate | `SPF-2x4` | 48" | 2 |  |
| Deck rim | `PT-2x4` | 93" | 2 |  |
| Deck joist | `PT-2x4` | 45" | 5 |  |
| Leg | `PT-4x4` | 31-7/8" | 6 |  |
| Coop wall stud (front/back) | `SPF-2x4` | 60-3/8" | 1 |  |
| Coop wall stud (front/back) | `SPF-2x4` | 36-3/8" | 1 |  |
| Coop end stud | `SPF-2x4` | 54-3/8" | 1 |  |
| Coop end stud | `SPF-2x4` | 42-3/8" | 1 |  |
| Partition bottom plate | `SPF-2x4` | 89" | 1 |  |
| Partition top plate | `SPF-2x4` | 91-11/16" | 1 | 14° ends |
| Partition stud 1 | `SPF-2x4` | 57-15/16" | 1 | 14° top |
| Partition stud 2 | `SPF-2x4` | 53" | 1 | 14° top |
| Partition stud 3 | `SPF-2x4` | 47" | 1 | 14° top |
| Partition stud 4 | `SPF-2x4` | 41" | 1 | 14° top |
| Partition stud 5 | `SPF-2x4` | 36-1/16" | 1 | 14° top |
| Coop front siding | `T111-19/32` | 64-13/16" | 1 |  |
| Coop back siding | `T111-19/32` | 40-13/16" | 1 |  |
| Coop end/partition A siding | `T111-19/32` | 64-13/16" | 2 | tapers 12" |
| Coop end/partition B siding pair | `T111-19/32` | 93-3/4" | 1 | one diagonal cut |
| Access door block | `SPF-2x4` | 22-1/2" | 4 |  |
| Access door batten | `SPF-2x4` | 21" | 4 | cleats on cut-out siding |
| Window block | `SPF-2x4` | 21-3/4" | 2 |  |
| Pop door block | `SPF-2x4` | 18-1/4" | 2 |  |
| Ramp cleat | `PINE-1x4` | 12" | 5 | ramp board from nest-box plywood |
| Gate stile | `PT-2x4` | 72" | 2 |  |
| Gate rail | `PT-2x4` | 29" | 3 |  |
| Opening trim | `PINE-1x4` | 21-3/4" | 2 |  |
| Corner trim | `PINE-1x4` | 64-13/16" | 2 |  |
| Corner trim | `PINE-1x4` | 40-13/16" | 2 |  |
| Roost | `SPF-2x4` | 89" | 1 |  |
| Nest lip | `PINE-1x4` | 21-3/4" | 1 |  |
| Nest block | `SPF-2x4` | 21-3/4" | 2 |  |
| Rafter | `SPF-2x6` | 120" | 7 |  |
| Purlin | `SPF-2x4` | 96" | 6 |  |
| Purlin | `SPF-2x4` | 60" | 6 |  |
| Fascia | `PINE-1x4` | 78" | 4 |  |

Offcut share by stock: `PT-2x4` 13%, `SPF-2x4` 7%, `PT-4x4` 0%, `T111-19/32` 31%, `PINE-1x4` 15%, `SPF-2x6` 0%.

## 7. Homestead cut list

| Part | Material | Length | Qty | Note |
|---|---|---:|---:|---|
| Deck rim | `PT-2x4` | 96" | 2 |  |
| Deck joist | `PT-2x4` | 93" | 5 |  |
| Skid | `PT-4x4` | 96" | 3 |  |
| Front plate | `SPF-2x4` | 96" | 2 |  |
| Front stud | `SPF-2x4` | 91-1/2" | 4 |  |
| Back plate | `SPF-2x4` | 96" | 2 |  |
| Back stud | `SPF-2x4` | 68-3/8" | 5 |  |
| Side bottom plate | `SPF-2x4` | 89" | 2 |  |
| Side top plate | `SPF-2x4` | 91-11/16" | 2 | 14° ends |
| Side stud 1 | `SPF-2x4` | 90-9/16" | 2 | 14° top |
| Side stud 2 | `SPF-2x4` | 85-5/8" | 2 | 14° top |
| Side stud 3 | `SPF-2x4` | 79-5/8" | 2 | 14° top |
| Side stud 4 | `SPF-2x4` | 73-5/8" | 2 | 14° top |
| Side stud 5 | `SPF-2x4` | 68-11/16" | 2 | 14° top |
| Front siding | `T111-19/32` | 96" | 2 |  |
| Back siding | `T111-19/32` | 72" | 2 |  |
| Side front siding | `T111-19/32` | 96" | 2 | tapers to 84 |
| Side back siding | `T111-19/32` | 84" | 2 | tapers to 72 |
| Door header | `SPF-2x6` | 45-3/4" | 2 |  |
| Door jack and filler | `SPF-2x4` | 74-1/2" | 3 |  |
| Door cripple | `SPF-2x4` | 11-1/2" | 1 |  |
| Door stile | `SPF-2x4` | 74" | 2 |  |
| Door rail | `SPF-2x4` | 28-3/4" | 3 |  |
| Door brace | `SPF-2x4` | 43-1/2" | 1 |  |
| Window block | `SPF-2x4` | 22-1/2" | 4 |  |
| Pop door block | `SPF-2x4` | 18-1/4" | 2 |  |
| Corner trim | `PINE-1x4` | 96" | 4 |  |
| Corner trim | `PINE-1x4` | 72" | 4 |  |
| Opening trim | `PINE-1x4` | 21-3/4" | 4 |  |
| Door trim | `PINE-1x4` | 76" | 2 |  |
| Door trim | `PINE-1x4` | 40" | 1 |  |
| Roost | `SPF-2x4` | 89" | 2 |  |
| Nest lip | `PINE-1x4` | 22-1/2" | 2 |  |
| Nest block | `SPF-2x4` | 22-1/2" | 4 |  |
| Rafter | `SPF-2x6` | 120" | 5 |  |
| Fly rafter | `SPF-2x6` | 120" | 2 |  |
| Fascia | `PINE-1x4` | 54" | 4 |  |

Offcut share by stock: `PT-2x4` 2%, `PT-4x4` 0%, `SPF-2x4` 9%, `T111-19/32` 9%, `SPF-2x6` 0%, `PINE-1x4` 10%.

## 8. Add-on 8x8 run, attached to the Cottage's 4 ft side

7 panels, one of which carries the gate.

| Part | Material | Length | Qty |
|---|---|---:|---:|
| Run panel rail | `PT-2x4` | 48" | 14 |
| Run panel upright | `PT-2x4` | 69" | 14 |
| Run panel mid rail | `PT-2x4` | 45" | 7 |
| Gate stile | `PT-2x4` | 66" | 2 |
| Gate rail | `PT-2x4` | 29" | 3 |
| Top joist | `PT-2x4` | 96" | 3 |
| Under-coop sill | `PT-2x4` | 45" | 1 |
