# Reference take-off

Companion to [PRD.md](PRD.md). These are the expected engine outputs for the default configuration of each launch model, and the source for the golden tests in PRD section 13.

- Calculated from the rules in PRD sections 6 to 8, using the seed prices in PRD section 9. **No unit has been built from these tables yet.** Treat them as a consistent paper design to test against, then correct both the rules and these tables after the first physical build.
- **Revised in M2** after modeling the Cottage in 3D. Back wall studs on Bantam, Cottage and Homestead are 7/8" longer, so the rafters sit on a full seat at the back instead of one edge.
- **Revised in M4** after modeling the runs and the other three coops. [What changed and why](#9-what-m4-corrected) is at the end.
- **Extended after M4** with the gable roof for Cottage and Homestead, the trim around Cottage's doors and stained nest boxes. [How the gable works](#12-gable-roof-door-trim-and-nest-boxes) is at the end.
- **Reframed before M5** after comparing the design with a coop someone built. [What changed and why](#13-framing-review) is at the end. Where it differs from an earlier note, it wins.
- Lengths are finished cut lengths, long point to long point, rounded down to 1/16". "Qty" is per coop.
- Default configuration: slanted metal roof, vinyl floor, 18x23 sliding windows (2 on Cottage and Homestead, 1 on Bantam and Breezeway), no add-on run.
- Dollar figures are the materials subtotal only: before contingency, sales tax, delivery and labor.
- "HC feet" is linear feet of 48"-wide hardware cloth needed before rounding up to rolls.
- Sheet-cut nest box parts and the ramp board come from the 15/32 plywood. They are laid out on sheets with the roof sheathing and the sheets are counted (PRD section 8.3), so they are not itemized as cuts here.

## 1. Totals by configuration

| Configuration | Metal | Shingle | PVC | Metal, bare floor | Lumber, trim and siding pieces | HC feet |
|---|---:|---:|---:|---:|---:|---:|
| Bantam | 1139.56 | 1133.50 | 1017.96 | 1091.56 | 115 | 44.1 |
| Cottage | 1189.04 | 1182.98 | 1071.84 | 1111.04 | 126 | 4.0 |
| Cottage + attached 8x8 run | 1626.74 | 1620.68 | 1509.54 | 1548.74 | 170 | 78.8 |
| Cottage + detached 8x8 run | 1644.44 | 1638.38 | 1527.24 | 1566.44 | 175 | 84.0 |
| Cottage, gable roof | 1291.77 | 1247.71 | 1181.32 | 1213.77 | 142 | 4.0 |
| Breezeway | 1787.15 | 1981.10 | 1724.15 | 1709.15 | 158 | 78.3 |
| Homestead | 1876.99 | 1881.87 | 1697.79 | 1738.99 | 123 | 4.7 |
| Homestead, gable roof | 1919.49 | 1886.37 | 1753.34 | 1781.49 | 135 | 4.7 |
| Homestead + attached 8x16 run | 2506.79 | 2511.67 | 2327.59 | 2368.79 | 184 | 117.7 |

Cheapest valid Cottage (PVC roof, no windows, bare floor): $857.04 alone, $1294.74 with the attached 8x8 run.

## 2. Shopping list, all configurations (metal roof)

| SKU | Bantam | Cottage | Cottage + attached 8x8 run | Cottage + detached 8x8 run | Cottage, gable roof | Breezeway | Homestead | Homestead, gable roof | Homestead + attached 8x16 run |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `SPF-2x4x8` | 18 | 25 | 25 | 25 | 28 | 27 | 36 | 51 | 36 |
| `SPF-2x4x10` |  |  |  |  | 1 |  |  | 1 |  |
| `SPF-2x6x8` |  |  |  |  |  |  | 1 | 1 | 1 |
| `SPF-2x6x10` |  |  |  |  |  | 7 | 7 |  | 7 |
| `PT-2x4x8` | 20 | 12 | 39 | 42 | 12 | 44 | 9 | 9 | 55 |
| `PT-4x4x8` | 2 | 3 | 3 | 3 | 3 | 2 | 3 | 3 | 3 |
| `PINE-1x4x8` | 10 | 11 | 11 | 11 | 11 | 11 | 18 | 18 | 18 |
| `PINE-1x2x8` | 1 | 2 | 2 | 2 | 2 | 1 | 3 | 3 | 3 |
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
| Bantam | `METAL-26x10` -3, `SHINGLE-BDL` +2 | `CDX-15/32` -2, `UNDERLAY` -1, `DRIP-10` -3, `METAL-26x10` -3, `SPF-2x4x8` -2, `PVC-26x10` +3, `RIDGECLOSURE` +2, `SPF-2x4x10` +4 |
| Cottage | `METAL-26x10` -3, `SHINGLE-BDL` +2 | `CDX-15/32` -2, `UNDERLAY` -1, `DRIP-10` -3, `METAL-26x10` -3, `SPF-2x4x8` -1, `PVC-26x10` +3, `RIDGECLOSURE` +2, `SPF-2x4x10` +4 |
| Cottage, gable roof | `METAL-26x10` -3, `RIDGECAP-10` -1, `RIDGECLOSURE` -2, `SHINGLE-BDL` +2 | `CDX-15/32` -2, `UNDERLAY` -1, `DRIP-10` -3, `METAL-26x10` -3, `RIDGECLOSURE` +2, `SPF-2x4x10` +5, `SPF-2x4x8` -1, `PVC-26x10` +3 |
| Breezeway | `CDX-15/32` +5, `METAL-26x10` -7, `RIDGECLOSURE` -2, `ROOF-FAST` -1, `SPF-2x4x8` -11, `PINE-1x4x8` +1, `SPF-2x6x10` +2, `UNDERLAY` +1, `DRIP-10` +5, `SHINGLE-BDL` +5 | `METAL-26x10` -7, `PVC-26x10` +7 |
| Homestead | `METAL-26x10` -5, `ROOF-FAST` -1, `SHINGLE-BDL` +4 | `CDX-15/32` -3, `UNDERLAY` -1, `DRIP-10` -4, `METAL-26x10` -5, `SPF-2x6x10` -2, `PVC-26x10` +5, `RIDGECLOSURE` +2, `SPF-2x4x10` +6 |
| Homestead, gable roof | `METAL-26x10` -5, `RIDGECAP-10` -1, `RIDGECLOSURE` -2, `ROOF-FAST` -1, `SHINGLE-BDL` +4 | `CDX-15/32` -3, `UNDERLAY` -1, `DRIP-10` -4, `METAL-26x10` -5, `RIDGECLOSURE` +2, `SPF-2x4x10` +7, `SPF-2x4x8` -3, `PVC-26x10` +5 |

## 4. Bantam cut list

| Part | Material | Length | Qty | Note |
|---|---|---:|---:|---|
| Deck rim | `PT-2x4` | 48" | 2 |  |
| Deck joist | `PT-2x4` | 45" | 3 |  |
| Leg | `PT-4x4` | 34-11/16" | 4 |  |
| Base rail | `PT-2x4` | 48" | 2 |  |
| Base tie | `PT-2x4` | 45" | 2 |  |
| Leg brace | `PT-2x4` | 24" | 8 | 45° both ends |
| Front plate | `SPF-2x4` | 48" | 2 |  |
| Front stud | `SPF-2x4` | 46-11/16" | 3 |  |
| Back plate | `SPF-2x4` | 48" | 2 |  |
| Back stud | `SPF-2x4` | 35-9/16" | 3 |  |
| Side bottom plate | `SPF-2x4` | 41" | 2 |  |
| Side top plate | `SPF-2x4` | 42-1/4" | 2 | 14° ends |
| Side stud 1 | `SPF-2x4` | 45-3/4" | 2 | 14° top |
| Side stud 2 | `SPF-2x4` | 40-13/16" | 2 | 14° top |
| Side stud 3 | `SPF-2x4` | 35-7/8" | 2 | 14° top |
| Front siding | `T111-19/32` | 53-15/16" | 1 |  |
| Back siding | `T111-19/32` | 41-15/16" | 1 |  |
| Side siding pair | `T111-19/32` | 96" | 1 | one diagonal cut |
| Access door block | `SPF-2x4` | 21-3/4" | 2 |  |
| Access door batten | `SPF-2x4` | 20-1/4" | 2 | cleats on cut-out siding |
| Window block | `SPF-2x4` | 21-3/4" | 2 |  |
| Window side | `SPF-2x4` | 23-1/4" | 2 |  |
| Window trim | `PINE-1x2` | 24-1/2" | 1 |  |
| Window trim | `PINE-1x2` | 21-7/16" | 2 |  |
| Pop door block | `SPF-2x4` | 18-1/4" | 2 |  |
| Ramp cleat | `PINE-1x4` | 12" | 5 | ramp board from nest-box plywood |
| Corner trim | `PINE-1x4` | 53-15/16" | 4 |  |
| Corner trim | `PINE-1x4` | 41-15/16" | 4 |  |
| Roost | `SPF-2x4` | 41" | 1 |  |
| Nest lip | `PINE-1x4` | 21-3/4" | 1 |  |
| Nest block | `SPF-2x4` | 21-3/4" | 2 |  |
| Nest shelf rail | `PT-2x4` | 23-7/8" | 2 |  |
| Nest shelf arm | `PT-2x4` | 9-7/16" | 2 |  |
| Nest brace | `PT-2x4` | 14" | 2 | 45° both ends |
| Nest hinge board | `PINE-1x4` | 23-7/8" | 1 |  |
| Rafter | `SPF-2x4` | 59-15/16" | 5 |  |
| Fly rafter | `SPF-2x4` | 59-15/16" | 2 |  |
| Fascia | `PINE-1x4` | 54" | 4 |  |
| Rake board | `PINE-1x4` | 59-15/16" | 2 |  |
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
| Gate post | `PT-2x4` | 66-1/2" | 1 |  |
| Gate stile | `PT-2x4` | 66" | 2 |  |
| Gate rail | `PT-2x4` | 19" | 3 |  |

Offcut share by stock: `PT-2x4` 5%, `PT-4x4` 28%, `SPF-2x4` 9%, `T111-19/32` 0%, `PINE-1x2` 30%, `PINE-1x4` 14%.

## 5. Cottage cut list

| Part | Material | Length | Qty | Note |
|---|---|---:|---:|---|
| Deck rim | `PT-2x4` | 96" | 2 |  |
| Deck joist | `PT-2x4` | 45" | 5 |  |
| Leg | `PT-4x4` | 34-11/16" | 6 |  |
| Base rail | `PT-2x4` | 96" | 2 |  |
| Base tie | `PT-2x4` | 45" | 3 |  |
| Leg brace | `PT-2x4` | 24" | 8 | 45° both ends |
| Front plate | `SPF-2x4` | 96" | 2 |  |
| Front stud | `SPF-2x4` | 46-11/16" | 4 |  |
| Back plate | `SPF-2x4` | 96" | 2 |  |
| Back stud | `SPF-2x4` | 35-9/16" | 5 |  |
| Side bottom plate | `SPF-2x4` | 41" | 2 |  |
| Side top plate | `SPF-2x4` | 42-1/4" | 2 | 14° ends |
| Side stud 1 | `SPF-2x4` | 45-3/4" | 2 | 14° top |
| Side stud 2 | `SPF-2x4` | 40-13/16" | 2 | 14° top |
| Side stud 3 | `SPF-2x4` | 35-7/8" | 2 | 14° top |
| Front siding | `T111-19/32` | 53-15/16" | 2 |  |
| Back siding | `T111-19/32` | 41-15/16" | 2 |  |
| Side siding pair | `T111-19/32` | 96" | 1 | one diagonal cut 53-15/16 → 41-15/16 |
| Door jack | `SPF-2x4` | 43-3/16" | 2 |  |
| Door header | `SPF-2x4` | 46-1/2" | 2 |  |
| Door curb | `SPF-2x4` | 43-1/2" | 1 |  |
| Access door batten | `SPF-2x4` | 20-1/4" | 4 | cleats on cut-out siding |
| Door trim | `PINE-1x4` | 41-3/16" | 3 |  |
| Door trim | `PINE-1x4` | 45" | 1 |  |
| Window block | `SPF-2x4` | 21-3/4" | 4 |  |
| Window side | `SPF-2x4` | 23-1/4" | 4 |  |
| Window trim | `PINE-1x2` | 24-1/2" | 2 |  |
| Window trim | `PINE-1x2` | 21-7/16" | 4 |  |
| Pop door block | `SPF-2x4` | 18-1/4" | 2 |  |
| Ramp cleat | `PINE-1x4` | 12" | 6 | ramp board from nest-box plywood |
| Corner trim | `PINE-1x4` | 53-15/16" | 4 |  |
| Corner trim | `PINE-1x4` | 41-15/16" | 4 |  |
| Roost | `SPF-2x4` | 89" | 1 | broad face up |
| Nest lip | `PINE-1x4` | 10-1/2" | 2 |  |
| Nest block | `SPF-2x4` | 10-1/2" | 2 |  |
| Nest block | `SPF-2x4` | 18-1/4" | 2 |  |
| Nest side stud | `SPF-2x4` | 20-1/2" | 2 |  |
| Nest shelf rail | `PT-2x4` | 23-7/8" | 2 |  |
| Nest shelf arm | `PT-2x4` | 9-7/16" | 2 |  |
| Nest brace | `PT-2x4` | 14" | 2 | 45° both ends |
| Nest hinge board | `PINE-1x4` | 23-7/8" | 1 |  |
| Rafter | `SPF-2x4` | 59-15/16" | 5 |  |
| Fly rafter | `SPF-2x4` | 59-15/16" | 2 |  |
| Fascia | `PINE-1x4` | 54" | 4 |  |
| Rake board | `PINE-1x4` | 59-15/16" | 2 |  |

Offcut share by stock: `PT-2x4` 10%, `PT-4x4` 28%, `SPF-2x4` 5%, `T111-19/32` 0%, `PINE-1x4` 5%, `PINE-1x2` 30%.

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
| Partition stud 4 | `SPF-2x4` | 42-1/2" | 1 | 14° top |
| Partition stud 5 | `SPF-2x4` | 37-9/16" | 1 | 14° top |
| Coop front siding | `T111-19/32` | 64-13/16" | 1 |  |
| Coop back siding | `T111-19/32` | 40-13/16" | 1 |  |
| Coop end/partition A siding | `T111-19/32` | 64-13/16" | 2 | tapers 12"; cut the partition pieces 44-1/2 wide |
| Coop end/partition B siding pair | `T111-19/32` | 93-13/16" | 1 | one diagonal cut; cut the partition pieces 44-1/2 wide |
| Door jack | `SPF-2x4` | 38-1/2" | 2 |  |
| Door header | `SPF-2x4` | 46-1/2" | 2 |  |
| Door curb | `SPF-2x4` | 43-1/2" | 1 |  |
| Access door batten | `SPF-2x4` | 20-1/4" | 4 | cleats on cut-out siding |
| Door trim | `PINE-1x4` | 36-1/2" | 1 |  |
| Door cripple | `SPF-2x4` | 6-1/2" | 1 | 14° top |
| Window block | `SPF-2x4` | 21-3/4" | 2 |  |
| Window side | `SPF-2x4` | 23-1/4" | 2 |  |
| Window trim | `PINE-1x2` | 24-1/2" | 1 |  |
| Window trim | `PINE-1x2` | 21-7/16" | 2 |  |
| Pop door block | `SPF-2x4` | 18-1/4" | 2 |  |
| Ramp cleat | `PINE-1x4` | 12" | 5 | ramp board from nest-box plywood |
| Gate post | `PT-2x4` | 72-1/2" | 1 |  |
| Gate stile | `PT-2x4` | 72" | 2 |  |
| Gate rail | `PT-2x4` | 29" | 3 |  |
| Corner trim | `PINE-1x4` | 64-13/16" | 2 |  |
| Corner trim | `PINE-1x4` | 40-13/16" | 2 |  |
| Roost | `SPF-2x4` | 89" | 1 |  |
| Nest lip | `PINE-1x4` | 21-3/4" | 1 |  |
| Nest block | `SPF-2x4` | 21-3/4" | 2 |  |
| Nest shelf rail | `PT-2x4` | 23-7/8" | 2 |  |
| Nest shelf arm | `PT-2x4` | 9-7/16" | 2 |  |
| Nest brace | `PT-2x4` | 14" | 2 | 45° both ends |
| Nest hinge board | `PINE-1x4` | 23-7/8" | 1 |  |
| Rafter | `SPF-2x6` | 120" | 7 |  |
| Purlin | `SPF-2x4` | 77-1/4" | 6 |  |
| Purlin | `SPF-2x4` | 96" | 3 |  |
| Purlin | `SPF-2x4` | 29-1/4" | 6 |  |
| Fascia | `PINE-1x4` | 78" | 4 |  |
| Rake board | `PINE-1x4` | 48-5/16" | 2 |  |
| Rake board | `PINE-1x4` | 71-11/16" | 2 |  |

Offcut share by stock: `PT-2x4` 11%, `SPF-2x4` 9%, `PT-4x4` 0%, `T111-19/32` 31%, `PINE-1x4` 14%, `PINE-1x2` 30%, `SPF-2x6` 0%.

## 7. Homestead cut list

| Part | Material | Length | Qty | Note |
|---|---|---:|---:|---|
| Deck rim | `PT-2x4` | 96" | 2 |  |
| Deck joist | `PT-2x4` | 93" | 5 |  |
| Skid | `PT-4x4` | 96" | 3 |  |
| Front plate | `SPF-2x4` | 96" | 2 |  |
| Front stud | `SPF-2x4` | 88-3/4" | 4 |  |
| Back plate | `SPF-2x4` | 96" | 2 |  |
| Back stud | `SPF-2x4` | 65-5/8" | 5 |  |
| Side bottom plate | `SPF-2x4` | 89" | 2 |  |
| Side top plate | `SPF-2x4` | 91-11/16" | 2 | 14° ends |
| Side stud 1 | `SPF-2x4` | 87-13/16" | 2 | 14° top |
| Side stud 2 | `SPF-2x4` | 82-7/8" | 2 | 14° top |
| Side stud 3 | `SPF-2x4` | 76-7/8" | 2 | 14° top |
| Side stud 4 | `SPF-2x4` | 70-7/8" | 2 | 14° top |
| Side stud 5 | `SPF-2x4` | 65-15/16" | 2 | 14° top |
| Front siding | `T111-19/32` | 96" | 2 |  |
| Back siding | `T111-19/32` | 72" | 2 |  |
| Side front siding | `T111-19/32` | 96" | 2 | tapers to 84 |
| Side back siding | `T111-19/32` | 84" | 2 | tapers to 72 |
| Door header | `SPF-2x6` | 45-3/4" | 2 |  |
| Door jack and filler | `SPF-2x4` | 74-1/2" | 3 |  |
| Door cripple | `SPF-2x4` | 8-3/4" | 1 |  |
| Door stile | `SPF-2x4` | 74" | 2 |  |
| Door rail | `SPF-2x4` | 28-3/4" | 3 |  |
| Door brace | `SPF-2x4` | 43-1/2" | 1 |  |
| Window block | `SPF-2x4` | 22-1/2" | 4 |  |
| Window side | `SPF-2x4` | 23-1/4" | 4 |  |
| Window trim | `PINE-1x2` | 24-1/2" | 4 |  |
| Window trim | `PINE-1x2` | 22-1/2" | 4 |  |
| Pop door block | `SPF-2x4` | 18-1/4" | 2 |  |
| Corner trim | `PINE-1x4` | 96" | 4 |  |
| Corner trim | `PINE-1x4` | 72" | 4 |  |
| Door trim | `PINE-1x4` | 76" | 2 |  |
| Door trim | `PINE-1x4` | 40" | 1 |  |
| Roost | `SPF-2x4` | 89" | 2 |  |
| Nest lip | `PINE-1x4` | 22-1/2" | 2 |  |
| Nest block | `SPF-2x4` | 22-1/2" | 4 |  |
| Nest shelf rail | `PT-2x4` | 23-7/8" | 4 |  |
| Nest shelf arm | `PT-2x4` | 9-7/16" | 4 |  |
| Nest brace | `PT-2x4` | 14" | 4 | 45° both ends |
| Nest hinge board | `PINE-1x4` | 23-7/8" | 2 |  |
| Rafter | `SPF-2x6` | 120" | 5 |  |
| Fly rafter | `SPF-2x6` | 120" | 2 |  |
| Fascia | `PINE-1x4` | 54" | 4 |  |
| Rake board | `PINE-1x4` | 60" | 4 |  |

Offcut share by stock: `PT-2x4` 2%, `PT-4x4` 0%, `SPF-2x4` 7%, `T111-19/32` 9%, `SPF-2x6` 0%, `PINE-1x2` 35%, `PINE-1x4` 18%.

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
| Leg | `PT-4x4` | 34-11/16" | 6 |  |
| Base rail | `PT-2x4` | 96" | 2 |  |
| Base tie | `PT-2x4` | 45" | 3 |  |
| Leg brace | `PT-2x4` | 24" | 8 | 45° both ends |
| Front plate | `SPF-2x4` | 96" | 2 |  |
| Front stud | `SPF-2x4` | 41-9/16" | 4 |  |
| Back plate | `SPF-2x4` | 96" | 2 |  |
| Back stud | `SPF-2x4` | 41-9/16" | 5 |  |
| Side bottom plate | `SPF-2x4` | 41" | 2 |  |
| Side top plate | `SPF-2x4` | 20-5/16" | 4 | 14° ends |
| Side stud 1 | `SPF-2x4` | 41-7/8" | 4 | 14° top |
| Side ridge post | `SPF-2x4` | 48-1/16" | 2 |  |
| Front siding | `T111-19/32` | 47-15/16" | 2 |  |
| Back siding | `T111-19/32` | 47-15/16" | 2 |  |
| Side siding | `T111-19/32` | 53-15/16" | 2 | comes to a point, 47-15/16 at both edges |
| Door jack | `SPF-2x4` | 38-1/16" | 2 |  |
| Door header | `SPF-2x4` | 46-1/2" | 2 |  |
| Door curb | `SPF-2x4` | 43-1/2" | 1 |  |
| Access door batten | `SPF-2x4` | 20-1/4" | 4 | cleats on cut-out siding |
| Door trim | `PINE-1x4` | 36-1/16" | 3 |  |
| Door trim | `PINE-1x4` | 45" | 1 |  |
| Window block | `SPF-2x4` | 21-3/4" | 4 |  |
| Window side | `SPF-2x4` | 23-1/4" | 4 |  |
| Window trim | `PINE-1x2` | 24-1/2" | 2 |  |
| Window trim | `PINE-1x2` | 21-7/16" | 4 |  |
| Pop door block | `SPF-2x4` | 18-1/4" | 2 |  |
| Ramp cleat | `PINE-1x4` | 12" | 6 | ramp board from nest-box plywood |
| Corner trim | `PINE-1x4` | 47-15/16" | 8 |  |
| Roost | `SPF-2x4` | 89" | 1 | broad face up |
| Nest lip | `PINE-1x4` | 10-1/2" | 2 |  |
| Nest block | `SPF-2x4` | 10-1/2" | 2 |  |
| Nest block | `SPF-2x4` | 18-1/4" | 2 |  |
| Nest side stud | `SPF-2x4` | 20-1/2" | 2 |  |
| Nest shelf rail | `PT-2x4` | 23-7/8" | 2 |  |
| Nest shelf arm | `PT-2x4` | 9-7/16" | 2 |  |
| Nest brace | `PT-2x4` | 14" | 2 | 45° both ends |
| Nest hinge board | `PINE-1x4` | 23-7/8" | 1 |  |
| Rafter | `SPF-2x4` | 29-3/16" | 10 | 14° at the ridge |
| Ceiling tie | `SPF-2x4` | 48" | 3 | top corners cut to the slope |
| Ridge board | `SPF-2x4` | 106-1/2" | 1 |  |
| Fly rafter | `SPF-2x4` | 29-3/16" | 4 | 14° at the ridge |
| Fascia | `PINE-1x4` | 54" | 4 |  |
| Rake board | `PINE-1x4` | 30" | 4 | 14° at the ridge |

Offcut share by stock: `PT-2x4` 10%, `PT-4x4` 28%, `SPF-2x4` 9%, `T111-19/32` 22%, `PINE-1x4` 6%, `PINE-1x2` 30%.

## 11. Homestead, gable roof cut list

| Part | Material | Length | Qty | Note |
|---|---|---:|---:|---|
| Deck rim | `PT-2x4` | 96" | 2 |  |
| Deck joist | `PT-2x4` | 93" | 5 |  |
| Skid | `PT-4x4` | 96" | 3 |  |
| Right plate | `SPF-2x4` | 96" | 2 |  |
| Right stud | `SPF-2x4` | 77-5/8" | 5 |  |
| Left plate | `SPF-2x4` | 96" | 2 |  |
| Left stud | `SPF-2x4` | 77-5/8" | 5 |  |
| End bottom plate | `SPF-2x4` | 89" | 2 |  |
| End top plate | `SPF-2x4` | 45-1/16" | 4 | 14° ends |
| End stud 1 | `SPF-2x4` | 77-15/16" | 4 | 14° top |
| End stud 2 | `SPF-2x4` | 82-7/8" | 3 | 14° top |
| End ridge post | `SPF-2x4` | 90-1/8" | 2 |  |
| Door header | `SPF-2x6` | 42-1/4" | 2 |  |
| Door jack | `SPF-2x4` | 72" | 2 |  |
| Door cripple | `SPF-2x4` | 5-3/8" | 1 | 14° top |
| Right siding | `T111-19/32` | 84" | 2 |  |
| Left siding | `T111-19/32` | 84" | 2 |  |
| End siding | `T111-19/32` | 96" | 4 | tapers to 84 |
| Door stile | `SPF-2x4` | 71-1/2" | 2 |  |
| Door rail | `SPF-2x4` | 28-3/4" | 3 |  |
| Door brace | `SPF-2x4` | 43-1/2" | 1 |  |
| Window block | `SPF-2x4` | 22-1/2" | 4 |  |
| Window side | `SPF-2x4` | 23-1/4" | 4 |  |
| Window trim | `PINE-1x2` | 24-1/2" | 4 |  |
| Window trim | `PINE-1x2` | 22-1/2" | 4 |  |
| Pop door block | `SPF-2x4` | 18-1/4" | 2 |  |
| Corner trim | `PINE-1x4` | 84" | 8 |  |
| Door trim | `PINE-1x4` | 73-1/2" | 2 |  |
| Door trim | `PINE-1x4` | 40" | 1 |  |
| Roost | `SPF-2x4` | 89" | 2 |  |
| Nest lip | `PINE-1x4` | 22-1/2" | 2 |  |
| Nest block | `SPF-2x4` | 22-1/2" | 4 |  |
| Nest shelf rail | `PT-2x4` | 23-7/8" | 4 |  |
| Nest shelf arm | `PT-2x4` | 9-7/16" | 4 |  |
| Nest brace | `PT-2x4` | 14" | 4 | 45° both ends |
| Nest hinge board | `PINE-1x4` | 23-7/8" | 2 |  |
| Rafter | `SPF-2x4` | 59-3/16" | 10 | 14° at the ridge |
| Ceiling tie | `SPF-2x4` | 96" | 3 | top corners cut to the slope |
| Ridge board | `SPF-2x4` | 106-1/2" | 1 |  |
| Fly rafter | `SPF-2x4` | 59-3/16" | 4 | 14° at the ridge |
| Fascia | `PINE-1x4` | 54" | 4 |  |
| Rake board | `PINE-1x4` | 60" | 4 | 14° at the ridge |

Offcut share by stock: `PT-2x4` 2%, `PT-4x4` 0%, `SPF-2x4` 12%, `SPF-2x6` 12%, `T111-19/32` 6%, `PINE-1x2` 35%, `PINE-1x4` 18%.

## 12. Gable roof, door trim and nest boxes

**The gable** is offered on Cottage and Homestead. Bantam's and Breezeway's roofs also cover their runs, so those stay slanted.

- The ridge runs side to side, halfway back. The slope is the same 3:12, so every angled cut is still 14°.
- The ridge is as high as the front wall under a slanted roof. That keeps the siding within 8 ft sheets and the eaves above an attached run: 12" lower eaves on Cottage would have run into the run's top joist.
- On Homestead the whole coop is then turned a quarter, so a peaked end faces front. See section 13.
- The two long walls are the same height: 44-9/16" framed on Cottage and 80-5/8" on Homestead, including the 7/8" that gives rafters a full seat.
- Each pair of rafters meets at a 2x4 ridge board, which stands on a post in each side wall. A ceiling tie beside every rafter pair between the side walls keeps the long walls from spreading. **Nobody qualified in structures has checked this yet.**
- Homestead's rafters span half as far, so they are 2x4 instead of 2x6.
- Cottage's sides no longer fit two to a sheet, so it takes one more sheet of siding. Its doors are 5-1/8" shorter and the windows move down to match, to leave room for trim under the eaves. The strip above the doors is ripped to 3".
- Roof plywood is counted from the sheet layout: 3 sheets on Cottage and 4 on Homestead, with the default nest banks cut from the offcuts. The plywood stops 1/8" short at the eaves, under the drip edge, so that four 12" strips fit across one sheet.

**Door trim** goes around Cottage's pair of doors: a strip up each outer edge and one over the joint, all on the doors, and a drip strip on the wall above both.

**Nest boxes** are stained to match the walls. Each bank adds about 7 sq ft and covers 2 sq ft of wall, so stain is `ceil((siding sq ft + 5 x banks) x 1.6 / 250)`. No default design needs more.

## 13. Framing review

Nobody qualified in structures has checked any of this yet, and no unit has been built from it.

| Where | Was | Now | Why |
|---|---|---|---|
| Cottage and Breezeway double doors | A wall stud between the two doors, with a single block over each | One clear opening 43-1/2" wide. Doubled 2x4 header on two jack studs, and a 2x4 curb below to hold litter in | The stud got in the way of cleaning. The doors now close against each other, behind a strip fixed to one of them |
| Raised legs | Four braces, front and back only | A 2x4 frame around the feet, and braces on all four sides | Nothing stopped the coop rocking front to back. The frame also holds the bottom of the mesh, so the separate sills are gone |
| Nest boxes | 1/2" plywood screwed to the wall | Boxes stand on a 2x4 shelf with two braces, and the lid is hinged to a 1x4 board | One 8 ft board per bank carries the weight of anyone leaning on it |
| Sloping roof ends | Bare rafters or purlin ends | A 1x4 rake board, tucked under the edge of the roofing | Keeps rain off the end grain. Purlins are 1-1/2" shorter to make room |
| Siding on Bantam, Cottage and Homestead | Covered 1-7/16" of a 4-1/4" floor frame | Covers all of it | Walls are 2-13/16" lower (2-3/4" on Homestead), so it takes no more sheets. Raised coops have legs 2-13/16" longer, so they are as tall as before. Breezeway's floor frame is inside its panels, which the siding already covers |
| Windows | Blocks above and below, trim above and below | A stud on each side too, sized to the opening the maker asks for, and 1x2 trim around the flange | They are bought as finished units, screwed through the flange into framing on all four sides. Next to a corner, the corner trim takes the place of one trim board |
| Cottage nest boxes | On the back | On the left end. A second bank goes in the middle of the back | The boxes sit on either side of a wall stud that stays whole. They are 10" above the floor, below the roost |
| Homestead with a gable | Doors under the eaves | Walk-in door, window and chicken door in the peaked end, nest boxes on the long left side | The peaked end is the front. With an attached run, the chicken door goes on the right side, inside the run. The door is 6'0" clear instead of 6'2-1/2", to fit its header under the slope |

**Window units.** Sizes follow common flush-mount aluminum shed windows that slide up and down. The 18x23 wants an 18-1/4" x 23-1/4" opening and the 12x18 a 12-1/4" x 18-1/4" one. A listing for the 12x18 gives 13-1/2" x 19-1/2" over the flange. The 18x23 is taken to be 19-1/2" x 24-1/2" by the same pattern, because no listing we found said so. Some sellers ask for 1/4" more. **Measure the window you buy before framing the opening.**

