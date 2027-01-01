# Style guide

How the CIY site looks, and why. The live examples are on `/style/`, which nothing links to. The values are in `src/styles/tokens.css`, and the shared pieces in `src/styles/components.css`. If this page and those files disagree, the files win: then fix this page.

## The idea

**The coop is the picture.** It is the product, so it is always the biggest, most colorful and most detailed thing on the screen. Everything around it is calm: white surfaces, dark green, one yellow button.

We are a coop building service with a good tool. The site should feel like a well-kept workshop: solid, friendly and exact. Not a farm-themed craft fair, and not a tech startup.

## Color

| Token | Value | Use it for |
|---|---|---|
| `pine` | #1B4A38 | The brand: the selected choice, the price bar, the logo |
| `pine-deep` | #123428 | The footer, and pine when pressed |
| `yolk` | #FFC233 | The one next step on a screen |
| `shell` | #D9EBE3 | A selected card, a note, one tinted band per page. The blue-green of an Easter Egger's egg |
| `meadow` | #F3F6F0 | Quiet areas and choices that are off |
| `white` | #FFFFFF | The page, cards and panels |
| `ink`, `muted` | #14261E, #4F6158 | Text, and less important text |
| `line`, `line-strong` | #DBE3DB, #77877D | Dividers, and the edges of controls |
| `alert`, `alert-soft`, `caution-soft` | #A62F1F, #FBE6E1, #FFF1CC | Problems and warnings only |

- Yolk is always a background with ink on it, never text on white. The exception is a short warning on pine.
- Red means a problem. Barn red belongs to coops, not to the site.
- Never write a color in a page or component. Add or reuse a token. The only exceptions are pictures of materials, such as the roofing samples and the lumber in cutting diagrams.
- Color is never the only sign. A selected choice also has a thick edge, and a message starts with "Note", "Watch out" or "Problem".

## Type

- **Gabarito** 700 for titles, prices and the names of coops. It is round and sturdy, like a routed sign.
- **Figtree** for everything else: 400 for text, 600 for labels and buttons, 700 for emphasis.
- Both are open fonts that ship with the site, so nothing loads from another company.
- Sizes: `size-h1`, `size-h2`, `size-h3`, `size-lead`, `size-body` (16 px) and `size-small` (14 px). Nothing is smaller than 14 px, except labels inside a drawing.
- Sentence case everywhere. No all caps.

## Space and shape

- Space comes in steps of 4 px: `space-1` to `space-8`. Use 16 px between related things, 24 px between groups and `space-8` between sections of a page.
- Corners: 10 px for controls, 20 px for cards, fully round for buttons.
- Shadows only on things that float: cards on the home page and tools on the 3D view.
- A page is at most 76 rem wide. The designer fills the whole screen.

## Pictures

- Show coops with the site's own 3D view. No flat drawings outside the plan, no stock photos, and nothing that looks like a photo of a coop we have built until there is one.
- `npm run build` and then `npm run pictures` retakes them all. A test fails when a coop has changed and its picture has not.
- Every picture has the same light, from the front right, with grass, a few pale trees and hens for scale.
- The plan keeps its flat drawings, because there the measurements matter.

## Buttons

| Kind | Class | When |
|---|---|---|
| Next step | `primary` | One per screen |
| Brand | `solid` | "Design a coop" in the header |
| Normal | none | Anything else |
| Quiet | `quiet` | Tools such as Undo |

Buttons say what happens. Every button is at least 44 px tall.

## Choices

The rules that keep the designer from getting confusing:

1. **Every option is a card you press.** The whole card works, not just a dot. Show a picture wherever the choice is about looks.
2. **One topic at a time.** Options are split into tabs, with "Next" at the bottom. A tab never disappears.
3. **Nothing vanishes.** A choice that a coop can't have stays in sight, grayed out, with the reason under the group. If another coop has it, say which.
4. **Nothing is lost.** If someone picks a coop that can't have one of their choices, tell them, remember it, and bring it back with a coop that can.
5. **Everything can be undone.** Undo and Redo are always in sight, and "Start over" can be undone too. A way to save is a switch, not a one-way button.
6. **Show what it costs.** Every choice carries its price difference, and the total is always on screen.
7. **Looks say what a press does.** Pick-one buttons share one rounded track. On and off is a switch. A plain button does something once.
8. **Phones scroll one thing: the page.** Nothing scrolls up and down inside it. The coop stays at the top and the price at the bottom.
9. A radio button or switch is always a real one underneath, so the keyboard and screen readers work.

## Forms

- Ask only for what we need, and mark the optional ones. The label sits above its field, never inside it.
- If sending fails, say so and keep every answer.
- Never show "sent" unless it was.

## Words

- **Short and sweet.** A headline is about five words, and the line under it is one short sentence or two very short ones. If a sentence can go, cut it. Warnings and measurements keep the words they need.
- Plain, as you'd say it to a neighbor. "Too small for 9 hens", not "Capacity exceeded".
- Estimates always say "About". Never promise a price or a build date.
- Keep the "Please don't build from this yet" line on the designer and every plan until someone qualified has checked the framing.
- Say so when something isn't ready. Never fake reviews, build counts or photos.

## Checks

- `tests/style.test.ts` checks that every pair of text and background colors reaches a contrast of 4.5 to 1, and control edges 3 to 1.
- Browser tests check that no page scrolls sideways, on a desktop and on a phone.
