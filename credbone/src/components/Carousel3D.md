# Carousel3D

How the 3D carousel in `components/Carousel3D.tsx` works. Read this before touching it or adding one.

## Three parts

1. **Stage:** a `data-type="stack"` group where every card sits in the same grid cell and is placed with an inline `transform` (X offset, Z depth, Y tilt). It can be dragged, and it takes the arrow keys.
2. **Caption:** the `caption` of the two items around the center, sliding and cross-fading under the stage. It's only rendered when at least one item has a `caption`.
3. **Controls:** Previous / Next round buttons around an endless tick rail. The rail scrolls with the cards and can be dragged or clicked too.

## Usage

```tsx
import Carousel3D, { Carousel3DItem } from "../components/Carousel3D";

const items: Carousel3DItem[] = data.map((d) => ({
  id: d.key,
  title: d.title,
  node: ({ centered }) => (
    <group data-background={centered ? "context" : "main-background"} data-radius="25">
      …
    </group>
  ),
  caption: (
    <group data-direction="column" data-align="center" data-gap="10">
      <text data-weight="700" data-text-size="medium" data-font-type="hero">{d.title}</text>
      <text data-wrap="wrap" data-opacity="40">{d.description}</text>
    </group>
  ),
}));

<group data-animation-name="appear-bottom" data-fill-mode="backwards" data-contain="">
  <Carousel3D items={items} fade={0} onChange={(i) => setSelected(data[i].key)} />
</group>
```

Wrap it in a `data-contain=""` group: the stage has no `data-contain` of its own (it's commented out), so side cards and the 3D depth spill past it.

## Props

| Prop | Default | Effect |
|---|---|---|
| `items` | required | `Carousel3DItem[]`, see below |
| `initialIndex` | `0` | Starting item. Read on mount only |
| `index` | – | Controlled item. When it changes, the carousel glides there the shortest way. Values that match the last snap target (e.g. echoed back from `onChange`) are ignored |
| `onChange` | – | `(index)` called when a snap **starts**, with the target item |
| `desktop` | `{ spread: .22, maxSpread: 240, sideCount: 2 }` | Layout at stage width ≥ 600px. Partial, merged over the default |
| `mobile` | `{ spread: .3, maxSpread: 140, sideCount: 1 }` | Layout at stage width < 600px |
| `layout` | `"spread"` | `"spread"` (flat row, below) or `"cylinder"` (cards around a ring, see **Cylinder layout**) |
| `cylinder` | `{ gap: 30, tilt: 0, arc: 360, back: 0 }` | Cylinder settings. Partial, merged over the default. Ignored in spread layout |
| `depth` | `160` | px each step sits further back (`translateZ`). Spread layout only |
| `tilt` | `35` | deg the side cards turn (`rotateY`), full from one step out. Spread layout only |
| `fade` | `0.3` | Opacity lost per step. `0` keeps every visible card opaque |
| `cardWidth` | `"260"` | `data-length` of each card |
| `perspective` | `"1200"` | `data-perspective` of the stage |
| `align` | `"center"` | Vertical alignment of cards of different heights |
| `controls` | `"full"` | Navigation under the stage: `"full"` (arrows + tick rail), `"arrows"`, `"rail"` or `"none"`. Drag, wheel, keys and side-card clicks work in every mode |
| `intro` | `true` | On mount, slide in from this many cards before `initialIndex`. `true` = 3, `false` / `0` = off, negative slides the other way. Mount-only |

**`Carousel3DItem`:** `id` (React key), `title` (card and tick `aria-label`), `node` (the card), `caption` (optional).

`node` can be a render function `({ centered, settled }) => …` to style the card differently while it's in the center. `centered` is true for the nearest card, even mid-drag. `settled` is `centered` and at rest: not dragged, and the position sits on a whole step (within 1e-4), so it is false during snaps, the intro, momentum and wheel swipes. Use it for things that should only appear once the card stops, like Base Colors' Copy button.

**Layout (`Carousel3DSpread`):** `spread` is the card spacing as a share of the stage width, capped at `maxSpread` px. `sideCount` is how many cards show on each side; it's capped at `floor((count - 1) / 2)` so the wrap point stays out of view. The breakpoint is the **stage's** width (ResizeObserver), not the viewport's.

## Cylinder layout

`layout="cylinder"` stands the cards around a ring, each facing out, with the centered card at the front.

- **`gap`:** px between neighbouring card edges. With the card width `W` (the first card's `offsetWidth`, measured with a ResizeObserver), the cards are the sides of a regular polygon: `R = (W + gap) / (2·tan(θ/2))`.
- **`arc`:** deg all items span. `360` is a full ring, and the wrap point sits right behind the front card, so it's seamless. Less opens the ring into an arc: the step angle is `θ = arc / count` (capped at 170°), so a smaller arc means a bigger radius and a flatter curve. On an arc a wrapping card jumps across the open side, but the usual fade hides it first (`sideCount` is capped so cards are gone by `count/2`).
- **`tilt`:** deg the whole ring leans on X. Negative is seen from above. It pivots on the front card, so the centered card stays in place and the far side rises.
- **Transform:** `rotateX(tilt) translateZ(-R) rotateY(offset·θ) translateZ(R)` per card. No wrapper or `preserve-3d` needed; the stage's `perspective` applies to each card.
- **`back`:** opacity (0..1) of cards turned past 90°. `0` gives them `data-backface-visibility="hidden"`, so they vanish. Above 0 they stay visible, seen from behind (mirrored) at that opacity, blended over a small band around edge-on (`BACK_BLEND`) so they don't pop.
- **Visible cards:** a full ring (`arc: 360`) shows every card and ignores `sideCount`, since its wrap is out of sight behind. An arc still uses `sideCount` to hide the wrap. `fade` applies to both; `depth` and `tilt` (the props) don't.
- One step of drag, wheel or keyboard is `W + gap` px, the arc length at the front, so cards follow the pointer like in spread layout.
- Cards stay hidden until both the stage and the first card are measured. Reduced motion falls back to a flat `translateX`.

Example: 7 cards of 260px with gap 30 → R ≈ 300px on a full ring, ≈ 655px with `arc: 180`.

**Perspective vs radius:** the look depends on `R / perspective`. Around 0.2 (e.g. R 590, `perspective="3000"`) the ring reads flat and even: the back and edge cards stay close to front size. Around 0.5 (R 590 at 1200) the back shrinks to about half and the ring looks deep. `data-perspective` has 300, 500, 800, 1000, 1200, 1500, 2000, 2500, 3000, 4000 and 5000.

## How it moves

- **Position:** one unbounded float, `position`. Every integer is a card, wrapped onto `items` with an always-positive `mod`, so the carousel loops forever in both directions. Each card's offset from the center is wrapped into `[-count/2, count/2)`.
- **Animation:** snaps run in JS with `requestAnimationFrame` (450ms ease-out cubic), not CSS transitions, so a card wrapping from one end to the other moves continuously instead of flying across the stage. `goTo(index)` takes the shortest way around.
- **Intro:** `position` (and the caption) start `intro` cards before `initialIndex`, capped at `count - 1`. Once the ResizeObserver reports a stage width, it glides to `initialIndex` over 900ms with an ease-out quint. It's a silent `animateTo` (no `onChange`), and a drag stops it like any snap. Cards stay hidden until the stage is measured, so the zero-spacing first frame never shows. It plays on every mount, e.g. each time Cards switches to the Carousel view.
- **Fade and wrap:** within `sideCount` a card loses `fade` per step. Past it, it fades to 0 over half a step and gets `visibility: hidden`, so it's invisible before it wraps.
- **Stacking:** `zIndex = 100 - distance * 10`.
- **Caption:** follows `position` with a lag (30% of the gap per frame), so it moves with the cards but trails slightly. It shifts 120px per step and is fully gone half a step out.
- **Rail:** 19 fixed tick slots (keyed by slot, never remounted) in one row. Only the row moves: it shifts by the fraction of a step and jumps back each whole step, which is invisible because the ticks are identical. Slot `k` stands for item `round(position) + k`. The edge fade is a static `data-mask="sides"` on the rail (50px each side, symmetric so no RTL rule), so the ticks carry no per-frame opacity.
- **Reduced motion:** with `prefers-reduced-motion` (read on mount, then followed), there's no intro, snaps jump, the caption doesn't lag, and cards only translate on X (no depth or tilt).

## Input

- **Drag:** pointer events on the stage (one step = card spacing) and the rail (one step = 15px tick spacing). Nothing happens until the pointer moves 8px; then it captures the pointer, sets `data-user-select="none"` and a `grabbing` cursor, and fires `POPOVER_DISMISS_EVENT` so open popovers close. `data-touch-action="pan-y"` keeps vertical page scroll working on touch.
- **Release:** velocity is smoothed over moves. The drag coasts 250ms on that velocity and snaps to the nearest card. A flick over 0.5px/ms always moves at least one card. Holding still for 100ms before release cancels momentum.
- **Grab mid-snap:** a press stops the running animation where it is. A tap without dragging finishes the snap to the nearest card.
- **Click after drag:** the click that follows a drag is swallowed in the capture phase, so cards and widgets don't fire.
- **Active card:** inside the centered card, presses on `input, textarea, select, button, canvas, a, [contenteditable], [data-interactive]` keep their own behavior and don't start a drag. That's what lets the Quick Demos apps work in the carousel. The centered card is marked `data-carousel-active="true"` (a JS hook only, no CSS behind it); every other card has its content set to `data-pointer-event="none"` and clicks through to `goTo`.
- **Portaled content:** React bubbles events from portals (popovers, mobile bottom sheets) up to the stage even though they're outside it in the DOM. Presses and keys whose target isn't DOM-inside the stage or rail are ignored, so a sheet's swipe-to-close doesn't also drag the carousel (and dismiss itself).
- **Keyboard:** the stage is focusable (`tabIndex={0}`); ← / → move one card, except while typing in a field.
- **Rail:** clicking a tick goes there.

## Patterns in use

- **Cards page, Carousel view** (`template/Cards.tsx`, `CarouselTemplate`): full-ring cylinder with the back of the ring showing (`layout="cylinder"`, `cylinder={{ gap: 20, tilt: -5, arc: 360, back: 0.3 }}`, `fade={0}`). `node` uses `centered` to lift the card (`context` + elevation) and to play its video only in the center. Double-click or a touch long press (500ms, shared `useLongPress` with the Card view) opens the item modal. Only the centered card gets it, since side cards are `pointer-event: none`. `initialIndex` starts on the selected item, and `onChange` syncs the selection, skipping the key that's already selected because `onSelect` toggles. The scroll `ref` sits outside the `appear-bottom` group so it measures the final position.
- **3D Carousel page** (`template/Carousel.tsx`, route `Components/Carousel`, nav after Layout & Switches): a tuning playground with sample cards. General has a Preset selector (Cylinder / Spread, popover like the Layout page's Grid Gap), a Controls selector (Full / Arrows / Rail / None, same popover) and a Fade toggle, plus sliders for item count and perspective (picks from the `data-perspective` values). The second group holds the cylinder's gap/tilt/arc/back or the spread's tilt/depth/spread/max spread/side cards. An Item section sets the sample cards' ratio (popover), images on/off (numbered gray blocks when off), width (slider over existing `data-length` values) and radius; these are demo-only and not copied. Copy Parameters puts the current carousel props on the clipboard, with `controls` only when it isn't the default `"full"`. Reset appears after the first change. All props are live, no remount.
- **Quick Demos** (`template/quickDemos.tsx`): live apps as cards (`DemoBlock mode="carousel" active={centered}`), `align="end"` so apps of different heights sit on one baseline, `fade={0}`. The interactive-selector rule is what keeps the apps usable.
- **Base Colors** (`template/BaseColorsDemo.tsx`, Colors page): one card per color × shade (Soft / Base / Deep), spread layout, `fade={0}`, `controls="none"` (the swatch grid is the navigation). Two-way sync with the swatch grid through `index` + `onChange`. The Copy button renders only when `settled` (a 45px slot keeps card heights equal) and works because it is `data-interactive`.
- Both pages wrap it in `data-animation-name="appear-bottom" data-fill-mode="backwards" data-contain=""`.

## Known issues

1. **Empty `items` crashes.** With `count = 0`, `mod` divides by zero and `items[index].title` throws in the rail.
2. ~~**`initialIndex` is mount-only.**~~ Use the controlled `index` prop to follow outside selection changes (Base Colors does). Cards still relies on `initialIndex`.
3. **`onChange` fires on no-op snaps.** Clicking the current tick, or a tap that finishes an interrupted snap, calls it with the index that's already centered. Cards guards against it; other callers have to as well. (The intro is silent, so it doesn't add to this.)
4. **`cardWidth` and `perspective` are only as good as the CSS.** They go straight into `data-length` / `data-perspective`, and `control.css` only defines `data-perspective` 300, 500, 800, 1000, 1200, 1500, 2000, 2500, 3000, 4000 and 5000. Any other value silently does nothing.
5. ~~**First frame is collapsed.**~~ Fixed: cards stay hidden until `stageWidth` is measured.
6. **Every frame re-renders every card.** Position is React state, so each animation frame re-renders all `node`s. Fine for images, heavier for live apps like Quick Demos.
7. **Magic numbers tied to markup.** `RAIL_HALF = 120` must match the rail's `data-length="240"`, and `TICK_SPACING = 15` the ticks' `data-length="15"`.
8. **Controls are inconsistent.** Previous uses `data-radius="40"` inside a `data-width="auto"` wrapper; Next uses `data-radius="full"` inside a bare `<group>`.
9. **Accessibility:** the stage has `aria-roledescription="carousel"` but no `aria-label`. Ticks have labels but no role and aren't focusable. Side cards are `aria-hidden` yet clickable. Arrow keys also move the carousel while a button inside the active card has focus.
10. **Small rings look odd.** A cylinder with 3 or fewer items is a triangle or a pair of cards; with few items and `arc: 360`, only the front card and its neighbours face forward, the rest are turned away and hidden.
11. **Cylinder assumes equal card widths.** The radius comes from the first card's width only.
12. **Leftover code:** commented-out `data-contain` on the stage and caption, and stray blank lines in the stage props.
