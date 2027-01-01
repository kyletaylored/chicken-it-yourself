# CIY (Chicken It Yourself): product requirements

| | |
|---|---|
| Status | In development. M0 to M4 built, framing revised once with the owner; see section 14 |
| Date | 2026-12-28, updated 2026-12-31 |
| Audience | The site owner, and the coding agent building the site |
| Companion | [REFERENCE-TAKEOFF.md](REFERENCE-TAKEOFF.md): expected cut lists, shopping lists and totals |

## 1. Summary

CIY is a free static website where someone picks or configures a chicken coop, sees it in 3D, and gets everything needed to build it: shopping list, cut list, cost estimate and step-by-step instructions. If they would rather not build it, they send the same design to the owner and ask for a quote.

The site is also the owner's production tool. Every design is made from one small set of standard parts, so any coop a customer configures is one the owner already knows how to cut, load and assemble. That is what makes a one-day build plausible.

**The one rule that shapes everything:** a design produces a single list of parts, and the 3D model, cut list, shopping list, price and instructions are all generated from that list. Nothing is maintained by hand in two places.

## 2. Goals and scope

### 2.1 Goals

1. A first-time builder can go from "I have six hens" to a printed plan without needing help.
2. All launch models share one kit of materials: 43 stock items cover all five models, both roofs, both window sizes and every run size.
3. A customer's request reaches the owner with a complete, buildable design attached.
4. The owner can open any design as a shop packet and prepare for a one-day installation.

### 2.2 Not in scope for launch

- Checkout, deposits, scheduling, accounts or a database. The site has no server.
- Live retailer pricing. Prices come from a file the owner updates.
- Free-form drawing. People choose from valid options and cannot create an unbuildable coop.
- Stamped engineering, permit drawings or a guarantee of code compliance.
- Wiring, plumbing, insulation and heaters. The chicken door is automatic, but runs on batteries.
- A choice of roof shape. Each coop has the one that suits it.

### 2.3 How we will know it works

| Measure | Target | How it is measured |
|---|---|---|
| Quote requests carrying a valid design link | 100% | Request emails |
| Material estimate against actual receipts | Within 15% on the first three builds | Owner's receipts |
| Extra store trips caused by a missing part | 0 by the third build | Owner's build log |
| On-site time, two people, Loft or Saltbox | 8 hours or less | Owner's build log |

## 3. Who it is for

| User | Wants | Main path |
|---|---|---|
| **DIY builder** | A trustworthy plan and an honest cost | Pick a model, adjust it, print the plan |
| **Build customer** | The right coop without the work | Pick a model, adjust it, request a build |
| **Owner** | Repeatable builds with no surprises | Open the request link, print the shop packet |

DIY builders get the full plan for free, with no email required. The build offer is visible but never blocks the plan.

## 4. Decisions

### 4.1 Decided in this draft

| Topic | Decision | Reason |
|---|---|---|
| Design source | Original designs on a 4 ft grid, informed by common public plans | Published plans are other people's copyrighted work. Sizes and general methods inform ours; their drawings, text and cut lists are not copied. |
| "Vinyl" roof | Corrugated PVC panels, since dropped | The owner first confirmed PVC, then agreed to drop it: the maker limits it to open, ventilated structures, and nothing under it stops a leak. It could come back as a cover for separate runs |
| Roof shape | One per coop. Modern has one 4:12 slope. Farmhouse, Garden cottage, Porch coop and Saltbox have a 9:12 gable, Loft a 12:12 one and A-frame a 24:12 one. Little barn has a barn roof, 30° at the top and 60° below | The owner asked for shapes that set the coops apart. Shingle and metal both suit every pitch used, and no coop needs more than a few saw settings |
| New look | A new set of designs, one at a time: Farmhouse, Garden cottage, Modern and A-frame, all built. The Cedar coop and run became a color of the Garden cottage, because with its run the two were almost the same. The first four models stay until the owner decides | The owner wasn't happy with the look of the first four, and approved mockups of these |
| Launch models | Five on the shared kit, a mobile one later | The mobile coop needs lighter framing, so it should follow once the kit is proven. |
| Labor price | Not shown. The button says "Request a build quote" | Owner's decision. The repository and all site code are public, so draft prices stay out of both. |
| Service area | Within 30 miles of Denton, Texas | Owner's answer |
| Quote requests | Sent to the owner's email through a form service that the owner is building on Cloudflare | Owner's answer. The form is built and stays closed until `quoteEndpoint` is set; see [QUOTE-SERVICE.md](QUOTE-SERVICE.md). The address lives in the form service's settings, never in the site or repository, where it would attract spam |

### 4.2 Still needed from the owner

None of these block development. Build with the default and keep each value in `site.config.ts`.

| # | Question | Default until answered |
|---|---|---|
| Q4 | Which store do you actually buy from? | Generic item names, seed prices from section 9 |
| Q5 | Are the model names right? | Farmhouse, Garden cottage, Modern, A-frame, Saltbox, Loft, Porch coop, Little barn, Rover |
| Q6 | Which of your past builds can we photograph for the site? | 3D renders only |

## 5. Research behind the design

### 5.1 Space and layout

Sources differ, so the site shows two flock sizes: **roomy** (the recommendation) and **maximum**.

| Item | What sources say | CIY rule |
|---|---|---|
| Indoor floor | Oregon State: at least 3 sq ft per bird with outdoor access. Delaware: 2 to 3. Tractor Supply: 3 to 4. | Roomy 5, maximum 4 sq ft per bird |
| Run | Oregon State, Delaware and Tractor Supply: 8 to 10 sq ft per bird | Roomy 10, maximum 8 sq ft per bird |
| Roost length | 5 to 12 in per bird across sources; Penn State 8 to 10 | 10 in per bird |
| Roost height | Oregon State and Utah State 18 in; Maryland 24; Utah State advises under about 36 | 24 in above the coop floor |
| Nest boxes | One per 4 to 5 hens; Penn State: two for the first four hens. About 12 in per side; Maryland allows 10x10 | One per 4 birds, minimum 2, each 11-1/4 W x 12 D x 12 H |
| Nest height | Utah State: at least 18 in above the floor | 18 in, always below the roost |
| Openings | Utah State and Maryland: cover with 1/2 in hardware cloth | 1/2 in, 19 gauge on every opening and run panel |
| Ventilation | High vents, no draft at bird level. No source gave a clear area ratio | At least 10% of floor area, at the eaves. **This figure is our assumption.** |

Tractor Supply rates its own 4x8 plan at 4 to 6 birds and its 8x8 at 6 to 9. Our roomy figure for a 4x8 is 6. Our 8x8 figure of 12 is higher than theirs, which is one reason the site leads with "roomy" and explains the math.

### 5.2 Materials

- **Shingles** need at least a 2:12 slope, with doubled underlayment below 4:12. No coop here is shallower than 4:12.
- **Metal panels** need 3:12 when seams are not sealed.
- **PVC panels** are not offered. The maker says they are for open, ventilated structures, and every roof here covers an enclosed coop.
- **T1-11 siding** can go directly on studs 24 in apart only if the panel is stamped for a 24 in span. The shopping list must say so.
- **Vinyl flooring** is widely reported as easy to clean. The common complaint is that it is slippery, so the instructions call for sealed edges and bedding on top.

### 5.3 Similar tools

Dakota Storage has a 3D coop configurator aimed at selling finished buildings, and ShedPro sells configurators to dealers. The searches for this draft did not find one that also hands over a free cut list and instructions. That gap is what CIY offers.

### 5.4 Limits of this research

The build environment could not open the plan and extension pages directly. The figures above come from search extracts of those pages. Items that affect safety are listed in section 15 to verify before launch.

## 6. The standard part system

Coordinates: X runs along the front, left to right. Y runs front to back. Z is up. All dimensions are inches, stored as decimals and displayed to the nearest 1/16 in, rounded down.

### 6.1 Fixed values

| Name | Value | Note |
|---|---:|---|
| Grid | 48 | Every footprint is a multiple of 48, except Farmhouse (48 x 72) and Garden cottage (80 x 96) with their runs, Modern (72 x 96) with its run, Porch coop (80 x 144, porch included) and A-frame (72 x 60) |
| Stud, joist and rafter spacing | 24 | On center |
| Actual 2x3 / 2x4 / 2x6 / 4x4 | 1.5 x 2.5 / 1.5 x 3.5 / 1.5 x 5.5 / 3.5 x 3.5 | |
| Slope | Per coop | Farmhouse, Garden cottage, Porch coop and Saltbox are 9:12: cos = 0.8, 37° cuts. Loft is 12:12: cos = 0.707107, 45° cuts. Modern is 4:12: cos = 0.948683, 18° cuts. Little barn has 30° and 60° slopes. A-frame is 2 up for 1 across: cos = 0.447214, 63° cuts with a circular saw |
| Saw kerf | 0.125 | |
| Leg length | 35.25 | On Saltbox, two from one 8 ft 4x4. 30 on Loft, three from one. 18.5 on Farmhouse, five from one |
| Raised floor height | 35.969 | Leg plus 23/32 plywood. 30.719 on Loft, 19.219 on Farmhouse |
| Run panel | 48 W x 72 H | Matches 48 in hardware cloth |
| Siding lap below the floor line | 4.25 | Siding covers the whole floor frame. |

### 6.2 Four choices that make it fast to build

1. **Nested sides.** On 4 ft deep coops the front is 53-15/16 in and the back is 41-15/16 in. Together with a saw cut they use exactly one 96 in sheet. The two sloped sides also come from one sheet with a single diagonal cut. The whole 4x8 shell takes **three sheets of siding with no waste beyond the saw cuts.**
2. **Openings fit between studs.** Windows, single doors, chicken doors and nest banks each fit in one stud bay or on either side of a stud, so only the walk-in door and the double doors need a header.
3. **Doors are the cut-outs.** The siding removed for an access door becomes the door.
4. **One roof length.** 8 ft deep roofs use a full 10 ft metal panel. 4 ft deep roofs use half of one.

### 6.3 The chicken door

Every coop has the common battery-powered kind, bought ready to mount. The opening is 8 in wide and 10 in tall, with its sill 3 in above the floor. The frame is 9-1/2 x 14 in and goes on the outside of the siding. Its panel slides up past the frame, so 12 in above it stays clear of trim, roof and windows. No brand is named.

### 6.4 Stud bays

A bay is the clear space between two studs. The configurator places openings in bays, never at arbitrary positions.

| Bay type | Clear width | Can hold |
|---|---:|---|
| Inner bay on a front or back wall; middle bays on an 8 ft side | 22-1/2 | Any opening |
| End bay on a front or back wall | 21-3/4 | Any opening |
| Bay on a 4 ft side; end bay on an 8 ft side | 18-1/4 | 12x18 window or chicken door only |

An 18x23 window needs an 18-1/4 in opening with a stud on each side, so it does not fit the narrow bays. A two-box nest bank is 23.9 in wide outside, so banks can sit in neighboring bays.

### 6.5 Framing rules

`W` is wall length along X, `D` is depth, `hi` and `lo` are framed heights of the front and back walls. Saltbox and Loft have their own shapes, in section 10 of the reference take-off. The steep coops and Little barn have theirs in the sections named below.

| Assembly | Rule |
|---|---|
| Deck | 2 rims at `W`; `W/24 + 1` joists at `D - 3`; 23/32 plywood on top; all framing pressure treated |
| Raised base | 4x4 legs inside the rim (4 for 4x4, 6 for 4x8), one paver per leg, 8 braces at 24 in (two on each side), and a 2x4 frame around the feet: 2 rails at `W` and a tie at `D - 3` beside each pair of legs. |
| Skid base | 3 4x4 skids at `W`, 9 pavers |
| Front or back wall | 2 plates at `W`; `W/24 + 1` studs at height minus 3. The back wall is framed 7/8 taller than `lo` |
| Rafter seats | A 3-1/2 x 7/8 birdsmouth at each wall. Without the taller back wall, rafters would touch the back plate along one edge only |
| Side wall | Fits between front and back. Bottom plate `D - 7`; top plate `(D - 7) / cos` |
| Side stud | Near face at `y`: length = `hi - 0.25y - 1.5 - 1.5/cos`. `y` is 3.5, then each multiple of 24 less 0.75, then `D - 5` |
| Opening | 2 blocks at bay width |
| Window | An opening block above and below, and a side stud on each side, all to the size the window's maker asks for. 1x2 trim butts against the flange on all four sides; beside a corner, the corner trim takes the place of one board |
| Double doors (Saltbox) | No stud between them. Two 2x4 headers at 46-1/2 on a jack at each side, and a 2x4 on edge on the bottom plate to hold litter in. Saltbox's left door laps the right one by 1/2 in |
| Nest bank | Plywood boxes on a pressure-treated 2x4 shelf: 2 rails at 23-7/8, 2 arms and 2 braces, all from one 8 ft board. The lid hinges on a 1x4 board |
| Rafters | `W/24 + 1`, two ties each. 2x4 at 57-1/8 for 4 ft depth, 2x6 at 117-1/8 for 8 ft depth, so that 60 and 120 in panels hang past them. Two extra fly rafters when sheathed. A 1x4 fascia at both eaves and a 1x4 rake board on both sloping ends, under the plywood |
| Roof width | `W + 12`. Sheathing and purlin joints land on rafters, and neighboring rows are staggered |
| Run panel | 2 rails at 48, 2 uprights at height minus 3, 1 mid rail at 45, all pressure treated. A gate panel's mid rail goes over the gate, and a gate post stands beside it |
| Panel under a sloping roof | Bottom rail level, top rail at width / cos, 2 uprights cut to the slope |

The space between rafters is left open at both eaves and covered with hardware cloth. That is the permanent ventilation: about 13% of floor area on raised coops.

**Keeping rain out.** The roofing hangs past the edge boards, and bent metal covers what it does not. An invariant test checks this on every design. The plan page lists the layers in order under "Keeping rain out".

| Edge | Shingles | Metal |
|---|---|---|
| Low | Drip edge on the bare plywood, underlayment over it, starter strip, shingles 1/2 in past the fascia | Drip edge, underlayment, foam strip in butyl tape, panels 1-3/8 in past the fascia |
| Sloping ends | Drip edge over the underlayment, starter strip, shingles 1/2 in past the rake board | Side trim over the panels, on butyl tape |
| Ridge | Cap shingles | Ridge cap on foam strips |
| High edge of a slanted roof | Cap on top of the shingles, down over the board | The same cap, on foam strips |

- No roof is shallower than 4:12, so one layer of underlayment is enough and metal panels need no tape between them.
- A rubber strip covers the hinge joint of every nest box lid.
- The guidance came from search summaries, because the makers' own pages could not be opened during research. Sources disagree on whether drip edge goes over or under the underlayment on metal roofs. The plan tells builders to follow the instructions that come with their roofing (V3).

**Farmhouse** differs in a few ways, explained in section 16 of the reference take-off:

- The side walls carry the rafters, and the ridge runs front to back on a post in each end wall.
- A doubled 2x4 header takes the place of the front wall's top plate, and another carries the wall above the nest box.
- The barn door has a 1x4 frame and an X. Its long brace runs from the bottom hinge up to the latch side.
- One outside box holds three 15 x 14 nests, with a lid on top and no other doors.
- 2x3s are used only for door battens and the nest box frame. Walls and roof are 2x4. (A-frame's end walls hold up nothing, so they are 2x3s too.)
- Ground anchors hold it down, without concrete.

**Garden cottage** is built like Farmhouse, with these differences, explained in section 20 of the reference take-off:

- It stands on skids and pavers, and you walk in through a 28-1/2 x 72 in doorway.
- Ceiling ties would be at head height, so the ridge is a 2x6 beam on a post in each end wall.
- The roof reaches 12 in past the front, over the door.
- It is 6 ft 8 in wide, so each roof slope is half a 10 ft panel, and its walls are 59 in, so the peak comes out of an 8 ft sheet of siding.
- The door has a 2x3 frame inside, and an X below its middle rail.

**Modern** has the same base and nest box as Garden cottage. Section 22 of the reference take-off explains the rest:

- One roof slope falls from the right wall to the left one, on notched 2x4 rafters. Whole 8 ft panels cover it.
- The door is at the tall end of the front, and has no X.
- A fixed 10x35 window is always there, high on the right, under a doubled header on its own jacks.
- The corner boards are painted like the siding, and there are no skirt boards, so the ramp hinges to a block of its own.
- With a run, the roof carries on over it. Its low side is 6 ft 2 in tall and its high side 8 ft 1 in, so there are no posts inside, and its gate is at the tall side.

**A-frame** is all roof, so it has no side walls. Section 24 of the reference take-off explains it:

- Rafters from 8 ft 2x4s sit on the edge of a raised 6x5 ft floor and hang past it. Whole 8 ft panels cover each side.
- It has a porch, and one square acrylic window that always comes with it. The window's trim starts more than 12 in above the chicken door, so the door can open under it.
- It comes only with a metal roof.

**Saltbox and Loft** replaced Cottage and Bantam in January 2027, because the owner found the older coops plain. Links to the old ones open the new ones with a note. Section 10 of the reference take-off explains them:

- Saltbox's ridge runs side to side, 17 in from the front, on a post in each end wall. Both slopes are 9:12, so the back wall is 10-1/2 in lower.
- Loft's 12:12 roof covers the coop and the run behind it. A square window and a vent sit in its peaks.

**Porch coop and Little barn** replaced Breezeway and Homestead, for the same reason:

- Porch coop is Garden cottage with taller walls and a 4 ft porch, on 4x4 posts that stand on pavers. Section 29 of the reference take-off explains it.
- Little barn's roof rests on three beams, so its rafters need no stiff joints and its walls no ties. Section 12 explains it.

**Hinges and latches** are the same on every coop: black 6 in T-hinges on doors and gates, 4 in barrel bolts with spring clips, and toggle latches on lids. The 3D view draws each as it is sold, and the part on the door swings with it.

### 6.6 Roof hatch

Part of A-frame's right slope lifts up for cleaning. It lies in the roof, level with it. Rain is kept out in four places:

1. The hatch's panels lap about 2 in over the ones beside them, like any other joint in the roof.
2. A rubber strip runs from under the panels above, over the hinges, onto the hatch's own panels.
3. The hatch closes on foam strip, on stops inside the opening.
4. The hatch runs past the low edge of the roof, so there is no seam at the bottom.

It weighs about 55 lb, and needs gas struts, two barrel bolts at the low edge and two pairs of small hinges.

Exact pieces are in [REFERENCE-TAKEOFF.md](REFERENCE-TAKEOFF.md), which is the contract where a rule here is less specific.

## 7. Models and options

### 7.1 Models

| Model | Layout | Footprint | Roomy / max birds | Base | Closest common design |
|---|---|---|---|---|---|
| **Farmhouse** | Raised 4x6 coop with a steep roof and a barn door in the peaked end, optional run behind it under the same roof | 4x6, or 4 ft wide with the run | 4 / 6 | Legs | Raised coop with a covered run |
| **Garden cottage** | Walk-in coop with a steep roof, a barn door in the peaked end and an outside nest box, optional run behind it under the same roof | 6 ft 8 in x 8 ft, plus run | 10 / 12 | Skids | Garden shed coop |
| **Modern** | Walk-in coop with one roof slope, a tall wood door and a long high window, optional run behind it under the same roof | 6x8, plus run | 9 / 12 | Skids | Modern shed coop |
| **A-frame** | Small raised coop that is all roof, with a porch and a roof hatch for cleaning. No run yet | 6x5 plus porch | 5 / 6 | 18-1/2 in legs | A-frame coop |
| **Saltbox** | Raised 4x8 coop with a pair of barn doors, flower boxes and a roof that reaches lower at the back, optional run | 4x8 plus run | 6 / 8 | Legs | 4x8 raised coop |
| **Loft** | 4x4 coop on tall legs, with a steep roof that carries on over the run behind it. Hens use the space below too | 4x8 | 3 / 4 | Legs | Small starter coop |
| **Porch coop** | Garden cottage's coop with taller walls, a long window, a gable vent and a 4 ft porch in front, optional run behind it under the same roof | 6 ft 8 in x 12 ft, plus run | 10 / 12 | Skids, and posts on pavers | Coop with a covered porch |
| **Little barn** | 8x8 walk-in barn with a pair of doors and a nest box on each side, optional run behind it under the same roof | 8x8 plus run | 12 / 16 | Skids | Small barn or shed coop |
| **Rover** (after launch) | Mobile coop and run on wheels | 4x8 | To be set | Wheels | Chicken tractor |

Overall heights above the ground are roughly 8 ft for Farmhouse, 8 ft 5 in for Garden cottage, 8 ft 8 in for Modern, 8 ft 2 in for A-frame, 8 ft 8 in for Saltbox, 8 ft 5 in for Loft, 9 ft 11 in for Porch coop and 9 ft 10 in for Little barn. Pavers are set flush with the ground, so run panels leave no gap to dig through. The engine calculates and shows this, because many places limit height.

### 7.2 Runs

- Saltbox can have no run, an **attached** run or a **detached** run. Loft includes its own.
- **Farmhouse** can have a run behind it, 4 ft wide and 4, 6 or 8 ft long, under its own roof. The space below the coop is closed in with mesh and counts as part of the run. A 4 ft run holds 5 hens at most, and the longer ones 6. The rest of this list is about the other runs.
- **Garden cottage** can have a run behind it, as wide as the coop and 8, 12 or 16 ft long, under its own roof. They hold 6, 10 and 12 hens at most. Its chicken door then moves to the back wall. The other runs are taller than its eaves, so they don't fit.
- **Modern** can have the same three lengths behind it, 6 ft wide, under its own roof. They hold 6, 9 and 12 hens at most. Its chicken door moves to the low end of the back wall.
- Other runs are 8 ft wide and 8, 12 or 16 ft long. Porch coop and Little barn can have the same three lengths behind them, under their own roofs, as wide as the coop. Both suggest 12 ft.
- **Attached:** the coop's side wall replaces one run panel on Saltbox. The run lines up with the back wall and extends 4 ft past the front.
- Panel count is `(2 x length + 2 x width - shared side) / 48`. The first front panel carries the gate, which hangs in a 36-1/2 in opening between one upright and a gate post, under the panel's mid rail.
- The end panels cover the ends of the front and back panels, so a run is exactly 8 ft wide. An attached run starts at the outside of the coop's corner trim, and on Saltbox the 4 ft of extra side panel butts against the front of that trim.
- The top is covered in hardware cloth, in 4 ft strips clamped down by a joist on edge at every seam. The site must warn that a mesh top can collect heavy snow.
- A 24 in hardware cloth apron lies flat around the outside to stop digging.

### 7.3 Options

| Option | Choices | Default |
|---|---|---|
| Roof shape | Not a choice. See section 3 | Per coop |
| Roof material | Metal, shingle. A-frame: metal only | Metal |
| Floor | Bare plywood, sheet vinyl | Vinyl |
| Window type | Ready-made sliding window, screened opening with hinged shutter | Sliding glass |
| Window size | 12x18, 18x23. Only 12x18 on Garden cottage | 18x23 |
| Window count | 0 up to the free bays | Per 7.4 |
| Nest banks (2 boxes each, 3 on Farmhouse, Garden cottage and Modern) | 1 up to the free bays | Enough for the maximum flock |
| Extras | On Garden cottage: a fixed 10x35 window over the nest box, and a 12 in louvered vent in the back peak. Modern has the window already, and A-frame and Loft the vent. Section 27 of the reference take-off explains the framing | None |
| Run | Per 7.2 | None |
| Siding and trim color | 8 presets, or pick your own for siding, trim and doors. Appearance only. The outside of the nest boxes matches the siding. Natural cedar gives Farmhouse, Garden cottage, Modern and A-frame wood trim and a brown roof. Modern and A-frame have wood-colored trim with every preset. With a preset, Farmhouse, Garden cottage, Modern and A-frame keep a wood-colored door | Barn red, white trim; sage on Farmhouse, slate blue on Garden cottage, harbor blue on Saltbox, cream on Loft |

### 7.4 Opening positions

Bays are numbered left to right on the front and back, and front to back on the sides. F front, B back, L left, R right.

| Model | Access | Chicken door | Nest banks, in order | Windows, in order | Default windows |
|---|---|---|---|---|---:|
| Farmhouse | Middle of the front | Right bay of the back | Middle of the right side | L2, R2 above the nest box | 2 |
| Garden cottage | Middle of the front | L4, or the middle of the back with a run | Middle of the right side | L2, both ends of the right side, both sides of the door | 5 |
| Modern | Right side of the front | L4, or the low end of the back with a run | Middle of the right side | L2, middle of the back, and always the long one over the nest box | 2 |
| A-frame | Roof hatch on the right | Middle of the front, onto the porch | Middle of the back | One square one over the chicken door, always | 0 |
| Saltbox | F2 and F3 together | Back of the right end | Middle of the left end | F1, F4, front of the right end, B1, B4 | 3 |
| Loft | Middle of the front | Right bay of the back | Middle of the right side | Middle of the left side, and always a square one in the front peak | 1 |
| Porch coop | Middle of the front | L4, or the middle of the back with a run | Middle of the right side | Both sides of the door, L2, both ends of the right side, and always the long one over the nest box | 3 |
| Little barn | Middle of the front, two doors | Middle of the back | Middle of the right side, then of the left side | Both sides of the doors, both ends of the right side, both ends of the left side | 4 |

No nest bank and window ever want the same bay. A mirrored layout is a later feature.

Roosts sit in lift-out brackets, higher than the nest boxes. On Farmhouse one bar runs front to back along the left wall. On Saltbox the bar runs side to side along the back. On the walk-in coops two bars run along the back.

## 8. Take-off engine

### 8.1 Pipeline

```mermaid
flowchart LR
  A[Design choices] --> B[Validate]
  B --> C[Parts with size and position]
  C --> D[3D model]
  C --> E[Cut list]
  C --> F[Build steps]
  E --> G[Shopping list]
  G --> H[Cost estimate]
```

The engine is plain TypeScript with no browser or React dependency. The same input always gives the same output.

### 8.2 Lumber and siding

1. Group cuts by material. Combine the coop and its run **before** calculating stock, so offcuts are shared.
2. Sort longest first. Put each cut in the first board with room, adding one kerf for every cut after the first.
3. If none fits, open the shortest stock length that holds it.
4. Stock lengths in feet: SPF 2x4 (8, 10), SPF 2x6 (8, 10), PT 2x4 (8), PT 4x4 (8), pine 1x4 (8), pine 1x2 (8), siding (8).

Every siding piece is one full 48 in sheet wide, so siding uses the same length-only method. The output keeps which cuts come from which board, because the shop packet needs it.

### 8.3 Items bought by area or count

| Item | Rule |
|---|---|
| Deck plywood | Floor area / 32, rounded up to half sheets |
| Roof sheathing  | From the same sheet layout, never turned: the 8 ft side runs across the rafters |
| Nest bank and ramp plywood | Laid out on 4x8 sheets together with the roof sheathing, then counted. An area rule (10.7 sq ft per bank x 1.15 / 32) came out one sheet over on the first 8x8 coop |
| Farmhouse roofing | Both sides are 40 in, so three pieces come from a 10 ft panel. The nest box lid takes one more piece, or 14 sq ft of shingles |
| Modern roofing | One 8 ft panel per 24 in of roof width, rounded up, plus one for the lid |
| A-frame roofing | Three 8 ft panels on the left and four on the right. The nest box lid comes from the hatch's offcuts |
| Roof hatch | Gas struts, weatherstrip and a 5x5 ft rubber sheet, 1 of each |
| A-frame floor plywood | 1-1/2 sheets, because the pieces don't fit on one |
| Garden cottage roofing | Both sides are 60 in, so two pieces come from a 10 ft panel. The lid is the same as Farmhouse's |
| Metal panels | Roof width / 24, rounded up. Halve and round up for 4 ft depth. A gable uses the same number, cut shorter |
| Foam closure strips | 12 ft packs: the low edges, plus the same again for the ridge cap or high-edge cap |
| Butyl tape | 50 ft rolls: under the foam strips and side trim and, below 4:12, along the laps between panels |
| Ridge cap (metal gable) | Roof width / 10 ft, rounded up. Shingle gables use cut-up shingles instead |
| Shingle bundles | (Roof area x 1.15, plus 1 sq ft per foot of ridge) / 33.3, rounded up |
| Underlayment | 1 roll per sheathed roof (at least 400 sq ft, enough for two layers on the largest roof) |
| Drip edge, side trim, high-edge cap | 10 ft lengths, with 5% added for laps and corners. Drip edge: the low edges, plus the sloping ends under shingles. Side trim: the sloping ends of a metal roof. High-edge cap: the width of a slanted roof |
| Starter strip | Shingle roofs: low edges and sloping ends / 100 ft, rounded up |
| Rubber strip | Per foot, the width of each nest box, rounded up |
| Roof fasteners | Shingle: 1 box. Panels: roof area / 70, rounded up |
| Vinyl | Floor area x 1.25, rounded up, plus 1 adhesive kit |
| Hardware cloth, eaves | Two strips, front and back, as long as the wall line. 8 in tall. Divide the area by 4 ft to get roll feet. On the steep roofs, two 6 in strips along the low edges, run included |
| Hardware cloth, coop | 0.5 ft per window, or 1 ft per 18x23 screened window, plus 1 ft for patches |
| Hardware cloth, add-on run | 6 ft per panel, plus (length / 4) x width for the top, plus half the outside perimeter for the apron, plus 32-3/4 in under an attached Saltbox. All in feet |
| Hardware cloth, built-in run | Loft: as Farmhouse's run, with 27-1/2 in under three sides of the coop. |
| Hardware cloth, Farmhouse run | Each side panel's height, the end up to its peak, 16 in under three sides of the coop, and half the whole outside perimeter for the apron |
| Hardware cloth, Garden cottage run | Each side panel's height, two strips up to the peak at the end, the gate's height, half the length of the apron on three sides, and 1 ft for the strip behind the skids |
| Hardware cloth, Modern run | The same, with one full strip and one half strip up to the roof at the end |
| Hardware cloth rolls | 24 in x 10 ft rolls, 1 per 5 ft, if 10 ft or less is needed and that is cheapest. Otherwise the cheapest mix of 25, 50 and 100 ft rolls that covers it |
| T-hinges, 6 in | 2 per raised door and run gate; 3 per walk-in door. So 4 on Saltbox's pair and 6 on Little barn's |
| Small hinge pairs | 1 per nest box lid and shutter, 2 for the roof hatch |
| Barrel bolts, 4 in | 2 per door, hatch and gate, and 1 per shutter. A pair of doors has 2 across the joint and 2 more inside the second door, into the header and the floor |
| Spring clips | 1 per bolt outside, so that a raccoon cannot slide it. None on the bolts inside a pair of doors |
| Toggle latches | 2 per nest box lid. They pull it down on its seal, and have a catch that has to be moved first |
| Rafter ties | 2 per rafter, not counting fly rafters; 1 per rafter on roofs with two sides, which have twice as many. Little barn: 1 on each top and side rafter, at the beam or the wall |
| Pavers | 1 per leg, 9 for skids, 1 per add-on run panel; plus 4 on Loft. A Farmhouse run takes 2 per panel joint and end: 4 for a 4 ft run, 6 for the others. So do the other runs under a coop's own roof, plus 1 under the ridge post of a 12 or 16 ft one, and 3 on Little barn. Porch coop has 4 more under its porch posts |
| Ground anchors | Farmhouse: 4, or 6 with a run. Garden cottage and Modern: 4, plus 2 for an 8 ft run or 4 for a longer one. A-frame: 4. Loft: 6. Saltbox: 4, plus 2 for every 8 ft of add-on run. Little barn: the same as Garden cottage. Porch coop: 2 more than that |
| 3 in screws | 1 box for Farmhouse, A-frame and Saltbox, 2 for Garden cottage, Modern, Loft, Porch coop and Little barn, 1 more per add-on run |
| Other fixed items | 1 box of 1-5/8 in screws, 2 caulk, 1 automatic chicken door; 1 box of mesh screws per 50 ft of hardware cloth |
| Stain | (Siding area + 5 per nest bank) x 1.6 / 250, rounded up. Areas: Farmhouse 110, Garden cottage 175, Modern 190, A-frame 55, Saltbox 115, Loft 75, Porch coop 220, Little barn 220 |

A shutter window uses the same framing and trim as a glass one, but no window unit: the siding cut-out is the shutter.

### 8.4 Flock size

```
max birds   = min(floor / 4, run / 8, roost inches / 10, nest boxes x 4)   each rounded down
roomy birds = min(floor / 5, run / 10, roost inches / 10, nest boxes x 4)  each rounded down
```

On A-frame, only floor with at least 9 in of headroom counts: 25 of its 30 sq ft.

Roost length is 65 in on Farmhouse, 146 on Garden cottage, 130 on Modern, 92 on A-frame, 41 on Loft, 89 on Saltbox, 146 on Porch coop and 178 on Little barn. With no run, or a detached one, leave the run out of the formula and show a note about outdoor space.

### 8.5 Messages to the user

| Condition | Type | Message meaning |
|---|---|---|
| Flock is over the maximum | Error | Suggest the next model or a longer run |
| Flock is between roomy and maximum | Note | It fits, but more space is better |
| Mesh-top run | Warning | Clear snow promptly |
| Total footprint over 120 sq ft | Note | Often the point where permits start. Local rules vary |
| Every design | Note | Check zoning, setbacks and HOA rules before building |

Saltbox with an 8x8 run is 96 sq ft in total. Little barn with a 16 ft run is 192, so it should show the permit note.

## 9. Prices and estimate

### 9.1 Seed price book

These prices make the site usable on day one. **"Listing" means a retailer price found in research, mostly from late 2026. "Assumed" means a placeholder the owner must replace.** Retail listings for the same item varied widely.

| SKU | Item | Price | Basis |
|---|---|---:|---|
| `SPF-2x3x8` | 2x3x8 stud | 3.60 | Assumed |
| `SPF-2x4x8` | 2x4x8 stud | 4.40 | Listing, 4.15 to 4.65 |
| `SPF-2x4x10` | 2x4x10 | 6.75 | Assumed |
| `SPF-2x6x8` | 2x6x8 | 7.50 | Assumed |
| `SPF-2x6x10` | 2x6x10 | 9.75 | Assumed |
| `PT-2x4x8` | Pressure-treated 2x4x8 | 4.90 | Listing, 4.48 to 4.88 |
| `PT-4x4x8` | Pressure-treated 4x4x8 | 11.50 | Assumed |
| `PT-4x4x10` | Pressure-treated 4x4x10 | 15.50 | Assumed |
| `PINE-1x4x8` | 1x4x8 trim | 6.00 | Assumed |
| `PINE-1x2x8` | 1x2x8 trim | 3.00 | Assumed |
| `T111-19/32` | T1-11 siding 4x8, stamped 24 in span | 44.78 | Listing |
| `PLY-23/32` | 23/32 sheathing plywood 4x8 | 41.20 | Listing |
| `CDX-15/32` | 15/32 CDX plywood 4x8 | 33.40 | Listing, 25.48 to 33.40 |
| `HC-24x10` | 1/2 in hardware cloth, 24 in x 10 ft | 22.00 | Assumed |
| `HC-48x25` | 48 in x 25 ft | 75.00 | Assumed |
| `HC-48x50` | 48 in x 50 ft | 135.00 | Assumed |
| `HC-48x100` | 48 in x 100 ft, 19 gauge | 235.40 | Listing; others 133 to 260 |
| `SHINGLE-BDL` | Architectural shingle bundle | 44.97 | Listing |
| `STARTER` | Starter strip shingles, 100 ft bundle | 50.00 | Assumed |
| `UNDERLAY` | Underlayment roll | 35.00 | Assumed |
| `DRIP-10` | Drip edge, 10 ft | 9.00 | Assumed |
| `METAL-26x8` | Corrugated metal, 26 in x 8 ft | 25.60 | Assumed |
| `METAL-26x10` | Corrugated metal, 26 in x 10 ft | 32.00 | Assumed, scaled from an 8 ft listing |
| `RIDGECAP-10` | Ridge cap, 10 ft | 22.00 | Assumed |
| `SIDETRIM-10` | Metal roof side (gable) trim, 10 ft | 18.00 | Assumed |
| `HIGHCAP-10` | High-edge cap for a one-slope roof, 10 ft | 20.00 | Assumed |
| `BENDTRIM-10` | Bent trim for the bend in a barn roof, 10 ft | 20.00 | Assumed |
| `ZFLASH-10` | Z-flashing for the joint between siding sheets, 10 ft | 9.00 | Assumed |
| `EPDM-5x5` | EPDM rubber sheet, 5 x 5 ft | 25.00 | Assumed |
| `RIDGECLOSURE` | Foam closure strips, 12 ft pack | 8.00 | Assumed |
| `BUTYL` | Butyl sealing tape, 50 ft roll | 12.00 | Assumed |
| `WIN-12x18` | 12x18 flush-mount shed window with screen | 50.00 | Listing |
| `WIN-18x23` | 18x23 flush-mount shed window with screen | 61.00 | Listing |
| `WIN-10x35` | 10x35 flush-mount transom window, fixed, tempered | 60.00 | Assumed. Listings for a 10x29 run about $50 to $58 |
| `ACRYLIC-18x24` | Clear acrylic sheet, 1/4 in, 18 x 24 in | 25.00 | Assumed |
| `VENT-12x12` | Louvered gable vent, 12 x 12 in | 20.00 | Assumed |
| `STRUT-PR` | Gas struts, pair, matched to the weight of the hatch | 40.00 | Assumed |
| `WEATHERSTRIP` | Foam weatherstrip, 17 ft roll | 7.00 | Assumed |
| `VINYL-SF` | Sheet vinyl, per sq ft | 1.50 | Listing range 1 to 3 |
| `VINYL-ADH` | Vinyl adhesive and edge sealant | 18.00 | Assumed |
| `SCREW-3` | 3 in exterior screws, 5 lb | 32.00 | Assumed |
| `SCREW-158` | 1-5/8 in exterior screws, 5 lb | 30.00 | Assumed |
| `SCREW-HC` | Screws and washers for hardware cloth | 15.00 | Assumed |
| `ROOF-FAST` | Roofing nails or gasketed screws | 15.00 | Assumed |
| `TIE` | Rafter tie | 0.90 | Assumed |
| `HINGE-PR` | Small exterior hinges, pair | 8.00 | Assumed |
| `THINGE` | T-hinge, 6 in, black | 8.00 | A Home Depot listing shows 8.68 |
| `BOLT` | Barrel bolt, 4 in, black, with a hole for a clip | 7.00 | Assumed |
| `CLIP` | Spring clip for a barrel bolt | 2.00 | Assumed |
| `LATCH` | Toggle latch for a lid, with a safety catch | 8.00 | Assumed |
| `AUTODOOR` | Automatic chicken door | 130.00 | Common battery models sold for $109 to $139 in December 2026 |
| `RUBBER-FT` | EPDM rubber strip, 6 in wide, per ft | 2.00 | Assumed |
| `CAULK` | Exterior caulk | 7.00 | Assumed |
| `STAIN-GAL` | Exterior stain, gallon | 38.00 | Assumed |
| `PAVER` | Concrete paver, 12 x 12 | 3.00 | Assumed |
| `ANCHOR` | Screw-in ground anchor, with strap | 9.00 | Assumed |

### 9.2 What the user sees

Estimate = materials subtotal + 10% contingency + sales tax (0% until the user enters a rate).

| Default design, metal roof | Materials | With 10% contingency |
|---|---:|---:|
| Farmhouse | $1,518 | $1,670 |
| Farmhouse + matching 4x4 run | $1,990 | $2,189 |
| Farmhouse + matching 4x6 run | $2,187 | $2,406 |
| Farmhouse + matching 4x8 run | $2,236 | $2,460 |
| Garden cottage | $2,316 | $2,548 |
| Garden cottage + long window and vent | $2,412 | $2,654 |
| Garden cottage + matching 8 ft run | $3,084 | $3,392 |
| Garden cottage + matching 12 ft run | $3,402 | $3,742 |
| Garden cottage + matching 16 ft run | $3,630 | $3,993 |
| Modern | $2,007 | $2,208 |
| Modern + matching 8 ft run | $2,713 | $2,984 |
| Modern + matching 12 ft run | $2,953 | $3,248 |
| Modern + matching 16 ft run | $3,202 | $3,523 |
| A-frame | $1,627 | $1,789 |
| Saltbox | $1,724 | $1,897 |
| Saltbox + attached 8x8 run | $2,195 | $2,414 |
| Loft | $1,791 | $1,971 |
| Porch coop | $2,821 | $3,103 |
| Porch coop + matching 8 ft run | $3,607 | $3,968 |
| Porch coop + matching 12 ft run | $3,883 | $4,272 |
| Porch coop + matching 16 ft run | $4,206 | $4,627 |
| Little barn | $2,791 | $3,070 |
| Little barn + matching 8 ft run | $3,750 | $4,125 |
| Little barn + matching 12 ft run | $4,194 | $4,613 |
| Little barn + matching 16 ft run | $4,462 | $4,908 |

- Show the estimate rounded to the nearest $10, labeled "rough estimate, materials only", with the date prices were last checked.
- Show what each choice does to the estimate next to it, including contingency and tax, so the numbers add up. Examples on Saltbox: vinyl floor +$86, shingles instead of metal -$30.
- Offer "ways to save". Saltbox with a shingle roof, bare floor and no windows drops to about $1,400 before contingency.
- Let the user overwrite any price or mark an item "already have it". Save this on their device and offer a reset. Scrap lumber is common, so this matters.
- Tools are listed separately and are not in the estimate.

## 10. The website

### 10.1 Pages

| Page | Purpose |
|---|---|
| `/` | What CIY is, every coop with its picture, what the plan includes, and the build service |
| `/choose/` | "Help me choose": five questions and two suggestions |
| `/coops/` | Every coop, filterable by flock size, floor area and walk-in. The filters are in the address |
| `/coops/[model]/` | One model: five pictures, facts, cost, what can change, each run with its flock and cost, "Make it yours" and "Get the plan" |
| `/design/` | The configurator |
| `/plan/` | The full plan for a design, made to print |
| `/build-for-me/` | The build service and quote request |
| `/style/` | Live examples of the style guide. Not linked |
| `/guides/` | Four short articles: space, predators, roofs and floors, permits. Each is a Markdown file in `src/pages/guides/` |
| `/shop/` | The owner's shop packet. Not linked and not indexed, but **not private** |

### 10.2 Two ways in

- **Browse:** choose a model, then adjust it.
- **Help me choose:** five questions on one page. How many hens? In a run or loose in the yard? How much room? Do you want to walk inside? What budget? The answer changes as they go.
  - It suggests the cheapest coop, with or without a run, that fits every answer and holds the flock at its *roomy* figure. It also suggests the next one of another model, and says why each fits.
  - If nothing fits everything, it says so and shows the closest one with what it misses. The number of hens matters most, then the run, room, walking in, budget and last a snug fit.
  - Room is measured around the coop, its roof, nest boxes and run, but not the mesh lying on the ground.
  - The answers are in the page address, and the designer opens with the same number of hens.

Both lead to the same configurator with choices filled in.

### 10.3 Configurator

- Desktop: the 3D view fills the screen beside a panel. The panel has the options, and a bar that always shows the cost, flock size and "Get the plan".
- The options share their space with "Look closer": layers, pull-apart and the parts list.
- Phone: the whole page scrolls. The 3D view stays at the top of the screen and the same bar at the bottom.
- Options come one tab at a time: coop (with the number of hens), run, roof, windows, inside (nest boxes and floor), color, and budget (ways to save).
- Undo, Redo and "Start over" are always in sight.
- A choice that a coop can't have is remembered, and comes back with a coop that can.
- Every change updates the model, cost and messages immediately.
- An option that is unavailable stays visible, with the reason.
- The page address always holds the full design, so copying it shares the design. Undo and the browser's Back button do the same thing.

### 10.4 3D view

- Rotate, zoom and reset. Presets for front, back, inside and top.
- **Layers:** show or hide roof, siding, framing and hardware cloth. "Inside" hides the roof and the front wall.
- **Large parts:** hide the roof, a wall, the run and so on, each with everything fixed to it. Do it from a part someone picked, or with checkboxes. The bar over the picture says what is hidden, with a button to put it back.
- **Exploded view** slider that separates the assemblies.
- Select a part to see its name, material and cut length, and highlight its line in the cut list.
- **Open doors** button that opens every door, lid, gate and hatch the way it really opens. Clicking a door opens that one. "Look closer" has a checkbox for each, and there a click tells what a part is instead.
- A hen model and a 5 ft 8 in person for scale, both optional.
- **Sizes** button that draws width, depth, height and floor height around the coop. They are measured from the parts, so they can't disagree with the plan.
- Built from the engine's parts as simple boxes and extruded shapes. No downloaded coop model files.
- If 3D is unavailable, show a flat drawing made from the same parts and keep everything else working.

### 10.5 Plan page

1. Summary: image, footprint, height, flock size, estimate and design link.
2. Sizes: all four sides at one scale, with the outside measurements, roof, floor height, doors and how far the nest boxes stick out.
3. Shopping list grouped by store aisle, with checkboxes, quantity, unit price and total.
4. Cut list grouped by material, with part labels. The letter in a label is the material, such as A3 for a 2x4.
5. Cutting diagrams showing each board and sheet, its cuts and its offcut.
6. Tools and safety gear.
7. Build steps with pictures.
8. Dates, assumptions and disclaimers.

Actions: print or save as PDF (using the browser), download the shopping list as CSV, copy link, request a build.

### 10.6 Request a build

Fields: name, email, optional phone, ZIP code, preferred timing, whether the ground is level, whether a truck and trailer can reach the site, notes. The design link, summary and estimate are attached automatically.

- Send to the owner's own form service, since the site has no server. [QUOTE-SERVICE.md](QUOTE-SERVICE.md) is the contract. Until its address is set, the page says quotes open soon and nothing can be sent.
- Include a hidden spam trap field. Do not ask for a street address or payment details.
- If sending fails, keep what was typed and offer a "copy request" button.
- State plainly that this is a request and not an order, and who receives the information.

### 10.7 Tone and look

The look is set by [STYLE-GUIDE.md](STYLE-GUIDE.md), written after the owner found the first version bland and confusing.

Friendly and practical, like a neighbor who has built a few. Light chicken humor in headings only, never in instructions, warnings or prices. Plain words: "hardware cloth (stiff wire mesh)" the first time it appears.

## 11. Build steps and the owner's shop packet

### 11.1 How steps are generated

Each part belongs to an assembly and a step. Step text is written once per model as a template, and the engine fills in quantities and lengths and removes steps that do not apply.

Each step shows a title, parts with labels and quantities, tools, instructions, a check ("diagonals match within 1/8 in"), and a 3D picture with this step's parts highlighted and later parts hidden.

A raised coop, in order:

| # | Step | Where |
|---:|---|---|
| 1 | Cut lumber and siding, and label every part | Shop |
| 2 | Build the deck | Shop |
| 3 | Lay vinyl on the deck, if chosen | Shop |
| 4 | Frame and side the front and back walls | Shop |
| 5 | Frame and side the two sloped walls | Shop |
| 6 | Cut openings, then make doors from the cut-outs | Shop |
| 7 | Build nest bank, ramp, roost and run panels | Shop |
| 8 | Stain or paint | Shop |
| 9 | Level the pavers, set the legs and deck | Site |
| 10 | Stand and fasten the walls | Site |
| 11 | Install rafters, ties and eave mesh | Site |
| 12 | Install the roof | Site |
| 13 | Hang doors, windows, nest bank, roost and ramp | Site |
| 14 | Assemble the run, top and apron, if chosen | Site |
| 15 | Final predator check: no gap over 1/2 in | Site |

Homeowners see the same steps without the shop and site labels.

### 11.2 One day on site

The one-day goal covers **on-site assembly after shop preparation**, not cutting and painting from raw lumber. These are planning targets, not measurements:

| Design | Two-person on-site target |
|---|---|
| Loft, Saltbox | 1 day |
| Saltbox + 8x8 run | 1 long day; confirm on the first build |
| Porch coop and Little barn, with or without run | Plan 2 days until timed |

Porch coop's side walls and the ends of Little barn are heavy with siding attached, so side them after standing or bring a third person.

### 11.3 Shop packet

`/shop/?...` takes the same design and prints:

- Cut sheet by board, in cutting order, with a box to tick for each board, and a tag for every piece (for example `COT-SIDE-L-STUD-2`).
- Pull list covering several coops at once, so two builds share offcuts. *(After launch.)*
- Panel list with sizes and loading order for the trailer: walls and doors built ahead, and the loose pieces for each step. What is needed last goes in first.
- Site checklist: level, access, distance to property line, underground utilities if digging.
- Blank time log per step and a blank column for actual cost, to improve the targets above.

Nothing links to it. A quote request carries its address, in `coop.shop`. This page is reachable by anyone who finds it. Keep fees, margins and customer details out of it and out of the repository.

## 12. Technical design

### 12.1 Stack

| Need | Choice | Why |
|---|---|---|
| Site | Astro, static output | Real HTML pages for search engines, little JavaScript outside the configurator |
| Configurator | React with TypeScript (strict) | Loaded only on `/design/`, `/plan/` and `/shop/` |
| 3D | three.js with React Three Fiber and drei | Parts map directly to components |
| State | Zustand, synced to the page address | |
| Input checks | Zod | Page addresses are untrusted input |
| Tests | Vitest, Playwright | |
| Hosting | GitHub Pages through GitHub Actions | As requested |

Versions on npm when this was written: astro 7.5.4, react 19.3.1, three 0.188.0, @react-three/fiber 9.8.2, @react-three/drei 10.7.9, zod 4.6.7, vitest 5.1.2. React Three Fiber 9.8.2 requires React below 19.4, so pin React.

### 12.2 Layout

```
src/
  engine/        # no React, no browser APIs
    catalog/     # models, options, materials, prices
    layout/      # design -> parts
    takeoff/     # parts -> cuts -> stock -> cost
    steps/       # parts -> instructions
    validate/
    url/         # design <-> page address
  components/    # configurator, 3D view, plan
  pages/
  content/       # guides, step text
  site.config.ts
tests/
docs/
```

### 12.3 Core types

The code in `src/engine/types.ts` and `src/engine/design.ts` is the authority. In outline:

```ts
type ModelId = 'farmhouse' | 'garden' | 'modern' | 'aframe' | 'saltbox' | 'loft' | 'porch' | 'barn';

interface Design {
  v: 1;
  model: ModelId;
  roof: 'metal' | 'shingle';
  roofShape: 'slant' | 'gable' | 'gambrel';
  floor: 'bare' | 'vinyl';
  windows: { type: 'slider' | 'shutter'; size: '12x18' | '18x23'; count: number };
  nestBanks: number;
  run: { kind: 'none' } | { kind: 'attached' | 'detached'; length: 48 | 72 | 96 | 144 | 192 };
  color: string | { siding: string; trim: string; doors: string }; // a preset, or own colors as #rrggbb
}

interface Part {
  id: string;            // stable label, e.g. COT-SIDE-L-STUD-2
  name: string;
  assembly: string;      // deck, wall-front, roof, run-panel-3 ...
  step: string;
  material: string;      // material family, e.g. SPF-2x4
  shape: Prism;          // a flat profile pushed along x, y or z, already in place
  source: Source;        // cut to length, shared blank, cut-out, or bought by area or count
  solid: boolean;        // false for thin goods that may touch other parts
  layer: 'frame' | 'siding' | 'roof' | 'mesh' | 'floor' | 'fixture';
}

interface Takeoff {
  cuts: CutLine[];
  boards: BoardLayout[]; // which cuts come from which board
  items: { sku: string; qty: number; unitPrice: number }[];
  subtotal: number;
  flock: { roomy: number; max: number };
  messages: { level: 'error' | 'warning' | 'note'; code: string }[];
}
```

### 12.4 Design in the page address

Readable parameters, for example:

`/design/?v=1&m=saltbox&r=metal&s=gable&f=vinyl&w=slider-18x23-3&n=1&run=attached-96&c=harbor`

Someone's own colors are written siding, trim, doors: `c=5b7389-fbf7ef-dfbd8b`.

Unknown or invalid values fall back to that model's default and show a notice. Old links must keep working: a change in meaning needs a new `v` and a converter.

### 12.5 Hosting

- The project address is `https://<owner>.github.io/chicken-it-yourself/`, so every link and asset must respect a base path. Keep it in one setting so a custom domain is a one-line change.
- **Commercial use:** GitHub says Pages is not intended for or allowed to be used as free hosting to run an online business, an e-commerce site, or a site primarily directed at facilitating commercial transactions. A free planning tool with a contact form and no checkout looks like a reasonable fit, but GitHub's wording does not address that case directly. Keep the free plans as the main purpose, never take payment on the site, and keep the output plain static files so it can move to another host within an hour.
- Pages limits: 1 GB site size and a soft 100 GB of traffic a month.

### 12.6 Quality bars

- **Speed:** content pages load no 3D code. On `/design/`, 3D loads after the page is usable, and total compressed JavaScript stays under 450 KB. A design change recalculates in under 50 ms on a mid-range phone.
- **Accessibility:** WCAG 2.2 AA. Everything works by keyboard, and nothing is available only in the 3D view. Color is never the only signal.
- **Privacy:** no tracking cookies. Saved prices stay on the device.
- **Browsers:** current and previous major versions of Chrome, Safari, Firefox and Edge.

## 13. Testing and acceptance

### 13.1 Engine

1. **Golden tests:** every configuration in REFERENCE-TAKEOFF.md sections 1 to 3 matches exactly, using the seed prices as a fixed test file. Cut lists match by part, length (within 1/16 in) and quantity.
2. **Always true, checked across every valid design:**
   - No cut is longer than its board, and cuts plus kerfs never exceed the board.
   - Every cut appears once in the board layouts.
   - Every lumber and siding part in the 3D model appears in the cut list, and the reverse.
   - No two solid parts overlap by more than 1/8 in.
   - Two openings never share a bay.
   - An attached run's top is below the coop's roof edge. On Saltbox the low eave is at the back, above the run, so this test matters.
3. **Address test:** every design survives a round trip through the page address.

If geometry work proves a reference number wrong, fix the reference in the same pull request and explain why. Do not bend the geometry to match it.

### 13.2 Site

| # | Accepted when |
|---|---|
| A1 | "Help me choose" with 6 birds and no walk-in recommends Saltbox with an 8x8 run |
| A2 | Changing the roof updates the 3D view, cost, shopping list and steps |
| A3 | A copied design link opens the same design in a private window |
| A4 | A printed plan has no cut-off tables, no split step pictures and no site navigation |
| A5 | A phone user can complete a design and send a request without zooming |
| A6 | With 3D disabled, a user can still configure, print and request |
| A7 | A quote request arrives with a working design link |
| A8 | Every page works under the project base path |
| A9 | A person who has not seen the project can follow the Saltbox steps on paper and name every part |

## 14. Delivery plan

Each milestone is one or more pull requests and ends with something the owner can check.

| # | Milestone | Done when |
|---|---|---|
| M0 | Project setup, checks on every pull request, deployment to Pages | A placeholder page is live. **Done** |
| M1 | Engine for Cottage without a run | Golden tests pass. **Done** |
| M2 | 3D view for Cottage, from engine parts | Owner confirms it looks buildable. **Built. The owner looked on 2026-12-29: not quite buildable yet, details to follow. The owner chose to do M4 first. **Revised after M4** against a video of a similar coop being built: clear double doors, tied and braced legs, framed nest box shelves, trimmed roof ends, siding over the floor frame, and fully framed ready-made windows. Section 13 of the reference take-off lists each change. The owner has not confirmed it as buildable yet. The other models share this framing in code (`src/engine/layout/walls.ts`, `base.ts`, `roof.ts`), so a change there reaches all of them** |
| M3 | Configurator and plan page for Cottage | A2 to A4 pass. **Built.** The steps part of A2 comes with M5 |
| M4 | Runs, then Bantam, Homestead and Breezeway | All golden tests pass. **Built.** Modeling corrected some reference numbers; see section 9 of the reference take-off. **Added at the owner's request:** gable roofs, trim around Cottage's doors, stained nest boxes, sizes on the 3D view and plan, and a color picker |
| M4b | New designs, starting with Farmhouse | Each one matches the look the owner approved, and golden tests pass. **Farmhouse, Garden cottage, Modern and A-frame are built**, with their cuts and prices in sections 14 to 16 and 18 to 25 of the reference take-off |
| M5 | Build steps and shop packet | Owner reviews the Farmhouse packet. **Steps for all eight coops are built** and follow the roof, floor, windows and run. **The shop packet is built** and waits for the owner's review |
| M6 | Home, gallery, chooser, guides and quote request | A1, A5 to A8 pass. **Everything here is built.** Requests wait for the owner's form service |
| M7 | **Owner builds one Saltbox from the printed plan** | Corrections fed back; A9 passes |
| M8 | Public launch | Section 15 is complete |

Finish Cottage from end to end before adding models. It exercises every part of the system, and mistakes are cheapest to fix with one model.

**After launch, in order:** Rover, roofed runs, larger sizes (4x12 and 8x12 shells), heavy-snow framing, multi-coop pull list, mirrored layouts, internal nest boxes, Spanish translation.

## 15. Before launch

### 15.1 Verify

| # | Check | Why |
|---|---|---|
| V1 | Rafter sizes and spacing against the current IRC or AWC span tables for the owner's snow load, especially 2x6 at 24 in over 8 ft | Structural. Research did not find a usable table |
| V2 | 2x4 deck joists at 24 in, legs and bracing with birds, bedding and a person's weight | Structural |
| V3 | The rain edges in 6.5 against the makers' own instructions for the shingles, panels and trim bought | Only search summaries could be read. |
| V4 | Window rough openings against the exact product bought | Listings vary by seller |
| V5 | Wind anchoring for every raised coop and mesh run | Every coop and run has anchors now, but nobody has checked their number or strength. Tall light coops can tip |
| V9 | Farmhouse's 9:12 roof framing, front header and nest box brackets | Structural |
| V10 | Garden cottage's 2x6 ridge beam (8 ft spans, no ties, over the run too), how the rafters are fastened to it, and the header under its front post | Structural |
| V11 | Modern's 2x4 rafters (5 ft 5 in between walls, 24 in apart, notched 1-1/8 in at the walls) against local snow, over the coop and its run, and the header over its long window | Structural |
| V12 | A-frame's frame: how the rafters are held at the floor and ridge, the opening in the right slope, wind on such tall sides, the struts, and whether the hatch stays dry | Structural, and a hose test on the first build |
| V13 | Small framing fixes: a brace in every gate, a block behind every nest hinge board, blocks under floor plywood joints, and three blocks that hold Modern's front overhang | In the plans, but not checked by anyone qualified |
| V6 | Every price marked "Assumed" | 33 of the 43 items in the price book |
| V7 | GitHub Pages terms, read in full by the owner | See 12.5 |
| V8 | Extension figures in 5.1 against the original pages | See 5.4 |

V1, V2, V5 and V9 should be reviewed by someone qualified in structures before plans are public.

### 15.2 Owner's business checklist

These are outside the website but should be settled before the first paid build: liability insurance, whether local rules require a contractor license or registration, sales tax on materials and labor, a written agreement with a deposit, and who is responsible for permits.

### 15.3 Risks

| Risk | Response |
|---|---|
| Someone builds a coop that fails | Section 15.1 review, clear disclaimers, conservative defaults |
| Prices go stale | Show the check date, make prices editable, review quarterly |
| 3D and the cut list disagree | One parts list and the tests in 13.1 |
| One-day builds turn out unrealistic | Time log from the first build before promising it to customers |
| GitHub objects to commercial use | Plain static files that can move host quickly |

## 16. Sources

**Space, roosts, nests and ventilation:** [Oregon State EC 1644](https://extension.oregonstate.edu/catalog/pub/ec-1644-backyard-chicken-coop-design), [Penn State](https://extension.psu.edu/small-scale-poultry-housing), [Maryland](https://extension.umd.edu/resource/housing-requirements), [Utah State](https://extension.usu.edu/poultry/research/housing-backyard-chickens), [Delaware](https://www.udel.edu/content/dam/udelImages/canr/pdfs/extension/factsheets/Steam-Team-Housing-and-Coop-Maintenance.pdf), [Minnesota](https://extension.umn.edu/agriculture/animals-and-livestock/poultry/caring-for-chickens-in-cold-weather)

**Common designs:** [Tractor Supply plans](https://www.tractorsupply.com/a/diy-chicken-coop-plans), [My Outdoor Plans 4x8](https://myoutdoorplans.com/animals/4x8-chicken-coop-plans/), [Ana White coops](https://ana-white.com/woodworking-projects/categories/buildings/chicken-coops?page=0), [Community Chickens](https://www.communitychickens.com/5-practical-chicken-coop-designs/)

**Materials:** [GAF minimum slope](https://www.gaf.com/en-us/blog/residential-roofing/minimum-slope-for-shingles-what-contractors-need-to-know-281474980375031), [metal roof slope](https://todayshomeowner.com/roofing/guides/minimum-slope-for-metal-roof/), [drip edge order](https://www.asphaltroofing.org/installation-of-drip-edge-at-eaves-and-rakes/), [starter strip and overhang](https://www.finehomebuilding.com/project-guides/roofing/the-starter-course), [underlayment and slopes, 2021 IRC](https://codes.iccsafe.org/content/IRC2021P3/chapter-9-roof-assemblies), [high edge of a shed roof](https://www.malarkeyroofing.com/app/uploads/2021/05/SteepSlope30-ShedRoof-Flashing-11-19.pdf), [metal panel edges](https://www.bestbuymetals.com/wp-content/uploads/2019/02/r-panel-install-guide.pdf), [metal on treated lumber](https://www.atas.com/wp-content/uploads/2019/07/Metal-Panels-and-Preservative-Treated-Lumber-Revised.pdf), [Palruf PVC](https://images.thdstatic.com/catalog/pdfImages/fc/fc2e730c-250a-4908-861a-28f8d3864f88.pdf), [APA wall installation](https://buildgp.com/wp-content/uploads/2018/11/APA-wall-installation-pdf.pdf), [vinyl coop floors](https://www.backyardchickens.com/threads/linoleum-coop-floors.1594047)

**Prices:** [lumber](https://constructlytools.com/cost-estimators/lumber-cost-calculator/), [T1-11](https://www.homedepot.com/b/Building-Materials-Siding-Wood-Siding/Wood/N-5yc1vZc8ajZ1z0vir2), [plywood](https://www.homedepot.com/b/Lumber-Composites-Plywood-Sheathing-Plywood/N-5yc1vZc7q5), [hardware cloth](https://www.homedepot.com/p/1-2-in-48-in-x-100-ft-19-Gauge-Double-Layer-Hot-Dip-Galvanized-Hardware-Cloth-Roll-OGSA05017/335140504), [shingles](https://theroofingbrief.com/cheapest-place-to-buy-shingles/), [metal panels](https://www.metalroofingsheet.net/metal-roofing-sheets/8ft-roofing-sheet-26-gauge/8ft-dark-gray-corrugated-metal-roofing-panel/), [PVC panels](https://www.homedepot.com/b/Building-Materials-Roofing-Roof-Panels/8-ft/Corrugated/N-5yc1vZaq4rZ1z11605Z1z1tkqu), [shed windows](https://www.walmart.com/c/kp/shed-window)

**Permits:** [Walnut Creek, CA](https://walnutcreekca.gov/government/community-development-department/permits/building-permits/building-and-land-use-regulations/accessory-structures), [Chandler, AZ](https://chandleraz.gov/sites/default/files/departments/development-services/City-of-Chandler-Detached-Buildings-Structures-Chart-January-2025.pdf), [Golden Valley, MN](https://www.goldenvalleymn.gov/DocumentCenter/View/796/accessory-structures-handout-PDF)

**Platform:** [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), [GitHub terms for Pages](https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features), [Formspree limits](https://help.formspree.io/articles/account-management/account-limits), [Web3Forms comparison](https://splitforms.com/blog/web3forms-vs-formspree-vs-splitforms), [Dakota Storage configurator](https://dakotastorage.com/custom-chicken-coops-that-fit-your-flock-design-yours-with-dakota/), [ShedPro](https://shedpro.co/3d-configurator-for-animal-structures/)
