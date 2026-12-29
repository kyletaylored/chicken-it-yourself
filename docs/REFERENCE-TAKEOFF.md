# Reference take-off

Companion to [PRD.md](PRD.md). These are the expected engine outputs for the default configuration of each launch model, and the source for the golden tests in PRD section 13.

- Calculated from the rules in PRD sections 6 to 8, using the seed prices in PRD section 9. **No unit has been built from these tables yet.** Treat them as a consistent paper design to test against, then correct both the rules and these tables after the first physical build.
- **Revised in M2** after modeling the Cottage in 3D. Back wall studs on Bantam, Cottage and Homestead are 7/8" longer, so the rafters sit on a full seat at the back instead of one edge. Window trim is now two 21-3/4" boards per window, top and bottom: side boards ran into the corner trim, and the window flange covers the sides.
- **Revised in M4** after modeling the runs and the other three coops. [What changed and why](#9-what-m4-corrected) is at the end.
- **Extended after M4** with the gable roof for Cottage and Homestead, the trim around Cottage's doors and stained nest boxes. [How the gable works](#12-gable-roof-door-trim-and-nest-boxes) is at the end.
- Lengths are finished cut lengths, long point to long point, rounded down to 1/16". "Qty" is per coop.
- Default configuration: slanted metal roof, vinyl floor, 18x23 sliding windows (2 on Cottage and Homestead, 1 on Bantam and Breezeway), no add-on run.
- Dollar figures are the materials subtotal only: before contingency, sales tax, delivery and labor.
- "HC feet" is linear feet of 48"-wide hardware cloth needed before rounding up to rolls.
- Sheet-cut nest box parts and the ramp board come from the 15/32 plywood. They are laid out on sheets with the roof sheathing and the sheets are counted (PRD section 8.3), so they are not itemized as cuts here.

## 1. Totals by configuration

| Configuration | Metal | Shingle | PVC | Metal, bare floor | Lumber, trim and siding pieces | HC feet |
|---|---:|---:|---:|---:|---:|---:|
| Bantam | 1114.76 | 1108.70 | 997.56 | 1066.76 | 98 | 44.0 |
| Cottage | 1131.74 | 1125.68 | 1014.54 | 1053.74 | 95 | 4.0 |
| Cottage + attached 8x8 run | 1584.14 | 1578.08 | 1466.94 | 1506.14 | 140 | 78.7 |
| Cottage + detached 8x8 run | 1606.74 | 1600.68 | 1489.54 | 1528.74 | 144 | 84.0 |
| Cottage, gable roof | 1225.67 | 1181.61 | 1119.62 | 1147.67 | 109 | 4.0 |
| Breezeway | 1761.75 | 1949.70 | 1698.75 | 1683.75 | 142 | 78.3 |
| Homestead | 1834.19 | 1839.07 | 1654.99 | 1696.19 | 97 | 4.7 |
| Homestead, gable roof | 1887.09 | 1853.97 | 1720.94 | 1749.09 | 109 | 4.7 |
| Homestead + attached 8x16 run | 2473.79 | 2478.67 | 2294.59 | 2335.79 | 158 | 117.7 |

Cheapest valid Cottage (PVC roof, no windows, bare floor): $804.14 alone, $1256.54 with the attached 8x8 run.

## 2. Shopping list, all configurations (metal roof)

| SKU | Bantam | Cottage | Cottage + attached 8x8 run | Cottage + detached 8x8 run | Cottage, gable roof | Breezeway | Homestead | Homestead, gable roof | Homestead + attached 8x16 run |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `SPF-2x4x8` | 18 | 24 | 24 | 24 | 25 | 26 | 36 | 52 | 36 |
| `SPF-2x4x10` |  |  |  |  | 1 |  |  | 1 |  |
| `SPF-2x6x8` |  |  |  |  |  |  | 1 | 1 | 1 |
| `SPF-2x6x10` |  |  |  |  |  | 7 | 7 |  | 7 |
| `PT-2x4x8` | 18 | 6 | 36 | 40 | 6 | 44 | 7 | 7 | 55 |
| `PT-4x4x8` | 2 | 2 | 2 | 2 | 2 | 2 | 3 | 3 | 3 |
| `PINE-1x4x8` | 8 | 10 | 10 | 10 | 10 | 8 | 14 | 15 | 14 |
| `T111-19/32` | 2 | 3 | 3 | 3 | 4 | 5 | 8 | 8 | 8 |
| `PLY-23/32` | 0.5 | 1 | 1 | 1 | 1 | 1 | 2 | 2 | 2 |
| `CDX-15/32` | 3 | 3 | 3 | 3 | 3 | 1 | 4 | 4 | 4 |
| `HC-24x10` |  | 1 |  |  | 1 |  | 1 | 1 |  |
| `HC-48x25` |  |  |  |  |  |  |  |  | 1 |
| `HC-48x50` | 1 |  |  |  |  |  |  |  |  |
| `HC-48x100` |  |  | 1 | 1 |  | 1 |  |  | 1 |
| `UNDERLAY` | 1 | 1 | 1 | 1 | 1 |  | 1 | 1 | 1 |
| `DRIP-10` | 3 | 3 | 3 | 3 | 3 |  | 4 | 4 | 4 |
| `METAL-26x10` | 3 | 3 | 3 | 3 | 3 | 7 | 5 | 5 | 5 |
| `RIDGECAP-10` |  |  |  |  | 1 |  |  | 1 |  |
| `RIDGECLOSURE` |  |  |  |  | 2 | 2 |  | 2 |  |
| `WIN-18x23` | 1 | 2 | 2 | 2 | 2 | 1 | 2 | 2 | 2 |
| `VINYL-SF` | 20 | 40 | 40 | 40 | 40 | 40 | 80 | 80 | 80 |
| `VINYL-ADH` | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| `SCREW-3` | 1 | 1 | 2 | 2 | 1 | 2 | 2 | 2 | 3 |
| `SCREW-158` | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| `SCREW-HC` | 1 | 1 | 2 | 2 | 1 | 2 | 1 | 1 | 3 |
| `ROOF-FAST` | 1 | 1 | 1 | 1 | 1 | 2 | 2 | 2 | 2 |
| `TIE` | 10 | 10 | 10 | 10 | 10 | 14 | 10 | 10 | 10 |
| `HINGE-PR` | 3 | 3 | 4 | 4 | 3 | 5 | 4 | 4 | 5 |
| `LATCH` | 6 | 6 | 8 | 8 | 6 | 8 | 6 | 6 | 8 |
| `POPKIT` | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| `CAULK` | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| `STAIN-GAL` | 1 | 1 | 1 | 1 | 1 | 1 | 2 | 2 | 2 |
| `PAVER` | 8 | 6 | 13 | 14 | 6 | 14 | 9 | 9 | 19 |

Bantam needs half a sheet of 23/32 plywood. Bill it as 0.5 in the shop packet and round up to 1 for a homeowner shopping list. The totals above use 0.5.

## 3. Shopping list changes by roof material (relative to metal)

| Model | Shingle | PVC |
|---|---|---|
| Bantam | `METAL-26x10` -3, `SHINGLE-BDL` +2 | `CDX-15/32` -2, `UNDERLAY` -1, `DRIP-10` -3, `METAL-26x10` -3, `SPF-2x4x8` -1, `PVC-26x10` +3, `RIDGECLOSURE` +2, `SPF-2x4x10` +4 |
| Cottage | `METAL-26x10` -3, `SHINGLE-BDL` +2 | `CDX-15/32` -2, `UNDERLAY` -1, `DRIP-10` -3, `METAL-26x10` -3, `SPF-2x4x8` -1, `PVC-26x10` +3, `RIDGECLOSURE` +2, `SPF-2x4x10` +4 |
| Cottage, gable roof | `METAL-26x10` -3, `RIDGECAP-10` -1, `RIDGECLOSURE` -2, `SHINGLE-BDL` +2 | `CDX-15/32` -2, `UNDERLAY` -1, `DRIP-10` -3, `METAL-26x10` -3, `RIDGECLOSURE` +2, `SPF-2x4x10` +5, `PVC-26x10` +3 |
| Breezeway | `CDX-15/32` +5, `METAL-26x10` -7, `RIDGECLOSURE` -2, `ROOF-FAST` -1, `SPF-2x4x8` -11, `SPF-2x6x10` +2, `UNDERLAY` +1, `DRIP-10` +5, `SHINGLE-BDL` +5 | `METAL-26x10` -7, `PVC-26x10` +7 |
| Homestead | `METAL-26x10` -5, `ROOF-FAST` -1, `SHINGLE-BDL` +4 | `CDX-15/32` -3, `UNDERLAY` -1, `DRIP-10` -4, `METAL-26x10` -5, `SPF-2x6x10` -2, `PVC-26x10` +5, `RIDGECLOSURE` +2, `SPF-2x4x10` +6 |
| Homestead, gable roof | `METAL-26x10` -5, `RIDGECAP-10` -1, `RIDGECLOSURE` -2, `ROOF-FAST` -1, `SHINGLE-BDL` +4 | `CDX-15/32` -3, `UNDERLAY` -1, `DRIP-10` -4, `METAL-26x10` -5, `RIDGECLOSURE` +2, `SPF-2x4x10` +7, `SPF-2x4x8` -3, `PVC-26x10` +5 |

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
| Run back upright | `PT-2x4` | 70-15/16" | 2 |  |
| Run back mid rail | `PT-2x4` | 45" | 1 |  |
| Run end rail | `PT-2x4` | 41" | 1 |  |
| Run end top rail | `PT-2x4` | 42-1/4" | 1 | 14° ends |
| Run end upright A | `PT-2x4` | 81-1/8" | 1 | 14° top |
| Run end upright B | `PT-2x4` | 71-1/4" | 1 | 14° top |
| Run end mid rail | `PT-2x4` | 38" | 1 |  |
| Under-coop sill | `PT-2x4` | 45" | 3 |  |
| Gate post | `PT-2x4` | 66-1/2" | 1 |  |
| Gate stile | `PT-2x4` | 66" | 2 |  |
| Gate rail | `PT-2x4` | 19" | 3 |  |

Offcut share by stock: `PT-2x4` 9%, `PT-4x4` 33%, `SPF-2x4` 10%, `T111-19/32` 0%, `PINE-1x4` 5%.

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
| Door trim | `PINE-1x4` | 37-1/2" | 2 |  |
| Door trim | `PINE-1x4` | 48" | 1 |  |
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

Offcut share by stock: `PT-2x4` 11%, `PT-4x4` 0%, `SPF-2x4` 9%, `T111-19/32` 0%, `PINE-1x4` 7%.

## 6. Breezeway cut list

| Part | Material | Length | Qty | Note |
|---|---|---:|---:|---|
| Front panel rail | `PT-2x4` | 48" | 6 |  |
| Front panel upright | `PT-2x4` | 91-1/2" | 6 |  |
| Front panel mid rail | `PT-2x4` | 45" | 3 |  |
| Back panel rail | `PT-2x4` | 48" | 6 |  |
| Back panel upright | `PT-2x4` | 68-3/8" | 6 |  |
| Back panel mid rail | `PT-2x4` | 45" | 3 |  |
| End panel 1 rail | `PT-2x4` | 44-1/2" | 2 |  |
| End panel 1 top rail | `PT-2x4` | 45-13/16" | 2 | 14° ends |
| End panel 1 upright A | `PT-2x4` | 92-1/16" | 2 | 14° top |
| End panel 1 upright B | `PT-2x4` | 81-5/16" | 2 | 14° top |
| End panel 1 mid rail | `PT-2x4` | 41-1/2" | 2 |  |
| End panel 2 rail | `PT-2x4` | 44-1/2" | 2 |  |
| End panel 2 top rail | `PT-2x4` | 45-13/16" | 2 | 14° ends |
| End panel 2 upright A | `PT-2x4` | 80-15/16" | 2 | 14° top |
| End panel 2 upright B | `PT-2x4` | 70-3/16" | 2 | 14° top |
| End panel 2 mid rail | `PT-2x4` | 41-1/2" | 2 |  |
| Tie plate | `SPF-2x4` | 96" | 2 |  |
| Tie plate | `SPF-2x4` | 48" | 2 |  |
| Deck rim | `PT-2x4` | 89" | 2 |  |
| Deck joist | `PT-2x4` | 41-1/2" | 5 |  |
| Leg | `PT-4x4` | 31-7/8" | 6 |  |
| Coop wall stud | `SPF-2x4` | 60-3/8" | 1 |  |
| Coop wall stud | `SPF-2x4` | 37-1/4" | 1 |  |
| Coop end stud | `SPF-2x4` | 56" | 1 | 14° top |
| Coop end stud | `SPF-2x4` | 44" | 1 | 14° top |
| Partition bottom plate | `SPF-2x4` | 89" | 1 |  |
| Partition top plate | `SPF-2x4` | 91-11/16" | 1 | 14° ends |
| Partition stud 1 | `SPF-2x4` | 59-7/16" | 1 | 14° top |
| Partition stud 2 | `SPF-2x4` | 54-1/2" | 1 | 14° top |
| Partition stud 3 | `SPF-2x4` | 48-1/2" | 1 | 14° top |
| Partition stud 4 | `SPF-2x4` | 42-1/2" | 1 | 14° top |
| Partition stud 5 | `SPF-2x4` | 37-9/16" | 1 | 14° top |
| Coop front siding | `T111-19/32` | 64-13/16" | 1 |  |
| Coop back siding | `T111-19/32` | 40-13/16" | 1 |  |
| Coop end/partition A siding | `T111-19/32` | 64-13/16" | 2 | tapers 12"; cut the partition pieces 44-1/2 wide |
| Coop end/partition B siding pair | `T111-19/32` | 93-13/16" | 1 | one diagonal cut; cut the partition pieces 44-1/2 wide |
| Access door block | `SPF-2x4` | 22-1/2" | 4 |  |
| Access door batten | `SPF-2x4` | 21" | 4 | cleats on cut-out siding |
| Window block | `SPF-2x4` | 21-3/4" | 2 |  |
| Pop door block | `SPF-2x4` | 18-1/4" | 2 |  |
| Ramp cleat | `PINE-1x4` | 12" | 5 | ramp board from nest-box plywood |
| Gate post | `PT-2x4` | 72-1/2" | 1 |  |
| Gate stile | `PT-2x4` | 72" | 2 |  |
| Gate rail | `PT-2x4` | 29" | 3 |  |
| Opening trim | `PINE-1x4` | 21-3/4" | 2 |  |
| Corner trim | `PINE-1x4` | 64-13/16" | 2 |  |
| Corner trim | `PINE-1x4` | 40-13/16" | 2 |  |
| Roost | `SPF-2x4` | 89" | 1 |  |
| Nest lip | `PINE-1x4` | 21-3/4" | 1 |  |
| Nest block | `SPF-2x4` | 21-3/4" | 2 |  |
| Rafter | `SPF-2x6` | 120" | 7 |  |
| Purlin | `SPF-2x4` | 78" | 6 |  |
| Purlin | `SPF-2x4` | 96" | 3 |  |
| Purlin | `SPF-2x4` | 30" | 6 |  |
| Fascia | `PINE-1x4` | 78" | 4 |  |

Offcut share by stock: `PT-2x4` 13%, `SPF-2x4` 11%, `PT-4x4` 0%, `T111-19/32` 31%, `PINE-1x4` 15%, `SPF-2x6` 0%.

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
| Gate post | `PT-2x4` | 66-1/2" | 1 |
| Gate stile | `PT-2x4` | 66" | 2 |
| Gate rail | `PT-2x4` | 29" | 3 |
| Top joist | `PT-2x4` | 96" | 3 |
| Under-coop sill | `PT-2x4` | 45" | 1 |

## 9. What M4 corrected

Drawing every part in place showed that some of the original numbers could not be built. Nothing here changes the Cottage without a run.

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


## 10. Cottage, gable roof cut list

| Part | Material | Length | Qty | Note |
|---|---|---:|---:|---|
| Deck rim | `PT-2x4` | 96" | 2 |  |
| Deck joist | `PT-2x4` | 45" | 5 |  |
| Leg | `PT-4x4` | 31-7/8" | 6 |  |
| Leg brace | `PT-2x4` | 24" | 4 | 45° both ends |
| Front plate | `SPF-2x4` | 96" | 2 |  |
| Front stud | `SPF-2x4` | 44-3/8" | 5 |  |
| Back plate | `SPF-2x4` | 96" | 2 |  |
| Back stud | `SPF-2x4` | 44-3/8" | 5 |  |
| Side bottom plate | `SPF-2x4` | 41" | 2 |  |
| Side top plate | `SPF-2x4` | 20-5/16" | 4 | 14° ends |
| Side stud 1 | `SPF-2x4` | 44-11/16" | 4 | 14° top |
| Side ridge post | `SPF-2x4` | 50-7/8" | 2 |  |
| Front siding | `T111-19/32` | 47-15/16" | 2 |  |
| Back siding | `T111-19/32` | 47-15/16" | 2 |  |
| Side siding | `T111-19/32` | 53-15/16" | 2 | comes to a point, 47-15/16 at both edges |
| Access door block | `SPF-2x4` | 22-1/2" | 4 |  |
| Access door batten | `SPF-2x4` | 21" | 4 | cleats on cut-out siding |
| Door trim | `PINE-1x4` | 36-1/2" | 2 |  |
| Door trim | `PINE-1x4` | 48" | 1 |  |
| Window block | `SPF-2x4` | 21-3/4" | 4 |  |
| Pop door block | `SPF-2x4` | 18-1/4" | 2 |  |
| Ramp cleat | `PINE-1x4` | 12" | 5 | ramp board from nest-box plywood |
| Corner trim | `PINE-1x4` | 47-15/16" | 8 |  |
| Opening trim | `PINE-1x4` | 21-3/4" | 4 |  |
| Roost | `SPF-2x4` | 89" | 1 | broad face up |
| Nest lip | `PINE-1x4` | 22-1/2" | 1 |  |
| Nest block | `SPF-2x4` | 22-1/2" | 2 |  |
| Rafter | `SPF-2x4` | 29-3/16" | 10 | 14° at the ridge |
| Ceiling tie | `SPF-2x4` | 48" | 3 | top corners cut to the slope |
| Ridge board | `SPF-2x4` | 108" | 1 |  |
| Fly rafter | `SPF-2x4` | 29-3/16" | 4 | 14° at the ridge |
| Fascia | `PINE-1x4` | 54" | 4 |  |

Offcut share by stock: `PT-2x4` 11%, `PT-4x4` 0%, `SPF-2x4` 6%, `T111-19/32` 22%, `PINE-1x4` 7%.

## 11. Homestead, gable roof cut list

| Part | Material | Length | Qty | Note |
|---|---|---:|---:|---|
| Deck rim | `PT-2x4` | 96" | 2 |  |
| Deck joist | `PT-2x4` | 93" | 5 |  |
| Skid | `PT-4x4` | 96" | 3 |  |
| Front plate | `SPF-2x4` | 96" | 2 |  |
| Front stud | `SPF-2x4` | 80-3/8" | 4 |  |
| Back plate | `SPF-2x4` | 96" | 2 |  |
| Back stud | `SPF-2x4` | 80-3/8" | 5 |  |
| Side bottom plate | `SPF-2x4` | 89" | 2 |  |
| Side top plate | `SPF-2x4` | 45-1/16" | 4 | 14° ends |
| Side stud 1 | `SPF-2x4` | 80-11/16" | 4 | 14° top |
| Side stud 2 | `SPF-2x4` | 85-5/8" | 4 | 14° top |
| Side ridge post | `SPF-2x4` | 92-7/8" | 2 |  |
| Front siding | `T111-19/32` | 84" | 2 |  |
| Back siding | `T111-19/32` | 84" | 2 |  |
| Side siding | `T111-19/32` | 96" | 4 | tapers to 84 |
| Door header | `SPF-2x6` | 45-3/4" | 2 |  |
| Door jack and filler | `SPF-2x4` | 74-7/8" | 3 |  |
| Door stile | `SPF-2x4` | 74-3/8" | 2 |  |
| Door rail | `SPF-2x4` | 28-3/4" | 3 |  |
| Door brace | `SPF-2x4` | 43-1/2" | 1 |  |
| Window block | `SPF-2x4` | 22-1/2" | 4 |  |
| Pop door block | `SPF-2x4` | 18-1/4" | 2 |  |
| Corner trim | `PINE-1x4` | 84" | 8 |  |
| Opening trim | `PINE-1x4` | 21-3/4" | 4 |  |
| Door trim | `PINE-1x4` | 76-3/8" | 2 |  |
| Door trim | `PINE-1x4` | 40" | 1 |  |
| Roost | `SPF-2x4` | 89" | 2 |  |
| Nest lip | `PINE-1x4` | 22-1/2" | 2 |  |
| Nest block | `SPF-2x4` | 22-1/2" | 4 |  |
| Rafter | `SPF-2x4` | 59-3/16" | 10 | 14° at the ridge |
| Ceiling tie | `SPF-2x4` | 96" | 3 | top corners cut to the slope |
| Ridge board | `SPF-2x4` | 108" | 1 |  |
| Fly rafter | `SPF-2x4` | 59-3/16" | 4 | 14° at the ridge |
| Fascia | `PINE-1x4` | 54" | 4 |  |

Offcut share by stock: `PT-2x4` 2%, `PT-4x4` 0%, `SPF-2x4` 13%, `T111-19/32` 6%, `SPF-2x6` 5%, `PINE-1x4` 16%.

## 12. Gable roof, door trim and nest boxes

**The gable** is offered on Cottage and Homestead. Bantam's and Breezeway's roofs also cover their runs, so those stay slanted.

- The ridge runs side to side, halfway back. The slope is the same 3:12, so every angled cut is still 14°.
- The ridge is as high as the front wall under a slanted roof. That keeps the siding within 8 ft sheets and the eaves above an attached run: 12" lower eaves on Cottage would have run into the run's top joist.
- Front and back walls are the same height: 47-3/8" framed on Cottage and 83-3/8" on Homestead, including the 7/8" that gives rafters a full seat.
- Each pair of rafters meets at a 2x4 ridge board, which stands on a post in each side wall. A ceiling tie beside every rafter pair between the side walls keeps the long walls from spreading. **Nobody qualified in structures has checked this yet.**
- Homestead's rafters span half as far, so they are 2x4 instead of 2x6. Its door header goes right under the top plate, which makes the door 3/8" taller.
- Cottage's sides no longer fit two to a sheet, so it takes one more sheet of siding. Its door and window openings move down 1" at the front to leave room for trim under the eaves.
- Roof plywood is counted from the sheet layout: 3 sheets on Cottage and 4 on Homestead, with the default nest banks cut from the offcuts. The plywood stops 1/8" short at the eaves, under the drip edge, so that four 12" strips fit across one sheet.

**Door trim** goes around Cottage's pair of doors: a strip up each outer edge, on the doors, and a drip strip on the wall above both. It takes one more 1x4.

**Nest boxes** are stained to match the walls. Each bank adds about 7 sq ft and covers 2 sq ft of wall, so stain is `ceil((siding sq ft + 5 x banks) x 1.6 / 250)`. No default design needs more.

