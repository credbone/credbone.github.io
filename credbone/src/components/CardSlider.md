# CardSlider

How the slider in `components/CardSlider.tsx` works. Read this before touching it or adding one.

## What it does

Shows one slide at a time in a clipped track that slides horizontally, with prev/next arrows and dots in a row below. It loops infinitely: going from the last slide to the first keeps sliding forward.

## Usage

```tsx
import CardSlider from "../components/CardSlider";

<CardSlider
  itemLabel="card"
  slides={items.map((item) => (
    <TiltedCard key={item.id}>…face…</TiltedCard>
  ))}
/>
```

## Props

| Prop | Default | Meaning |
|---|---|---|
| `slides` | | One node per slide. Each is centered in a full-width frame with 30px padding (room for a lifted TiltedCard). |
| `itemLabel` | `"slide"` | Word used in the controls' labels: "Previous card", "Show card 2". |
| `arrows` | `"auto"` | Prev/next arrows. `"auto"` hides them on touch-first devices (no hover or a coarse pointer, via `data-adaptive="pointer"`), where a swipe moves the slider. `"always"` / `"none"` ignore the device. |
| `arrowTooltips` | `false` | "Previous" / "Next" tooltips on the arrows. |

## How it moves

- **Track:** `[clone of last, ...slides, clone of first]`, moved with an inline `translateX(-pos × 100%)` and `data-transition-prop="transform"` + `data-duration=".525"`.
- **Loop:** on `transitionend` at a clone, the duration attribute is dropped and the track jumps to the real slide the clone copies. The next move turns the duration back on in the same render, so it animates. Clicks during the jump are ignored.
- **No remounting:** slides mount once, so their entrance animations (`appear-bottom`, `Count`…) play once, on page load, for every slide and clone at the same time. Moving never restarts them.
- **Arrows:** 36px round `adaptive-gray` buttons, the same as Carousel3D's. Their "Previous" / "Next" tooltips are off unless `arrowTooltips` is set.
- **Dots:** 8px `text` dots at 20% opacity, each centered in a fixed 20px cell (the click target). They never change; the indicator marks the active one.
- **Indicator:** a solid `text` pill, the same 8px as a dot at rest, absolutely placed over the dots with inline `left` / `right` (`data-transition-prop="position"`, `.325s`). Its edges cover `span`, a [from, to] pair of track positions. A move first sets `span` to cover both cells, so the leading edge runs ahead and the pill stretches in the direction of travel. After `STRETCH_HOLD` (200ms) it sets both to the target, so the trailing edge catches up, ending about when the track does. Two copies sit one row-width to each side. The pills sit in a wrapper that runs the full row length and has the pill's height (8px) and radius, which clips them, so a pill leaving or entering at an end is cut to the same rounded shape. On a wrap, one pill stretches out past the end while a copy stretches in from the other end. When the track snaps back from its clone, the pills snap with it (no transition), out of sight.
- **Swipe (touch):** the viewport has `data-touch-action="pan-y"`, so vertical swipes scroll the page. A finger that drifts more than `SWIPE_SLOP` (8px) within `SWIPE_WINDOW` (300ms), mostly sideways, drags the track: transitions go off and an inline `drag` px offset follows the finger, clamped to one slide either way (the clones cover both ends). On release it changes slide if dragged past `SWIPE_DISTANCE` (60px, or a quarter of the width if smaller) or flicked faster than `SWIPE_SPEED` (0.3 px/ms); otherwise it settles back. A `touchcancel` always settles back. While dragging, the indicator's leading edge follows the finger: `span` becomes [pos, pos + progress] (or the mirror for a backward drag), where progress is the drag as a fraction of the width, so a full slide's drag stretches it to the next dot. Transitions are off then, so it tracks the finger directly; on release it either continues into the normal stretch-and-shrink or eases back to its dot. At the ends the copy pill stretches in from the other side, as on a wrap. A finger that rests 300ms is ignored. Those numbers match TiltedCard's `HOLD_SLOP` / `HOLD_DELAY`, which drops its hold on the same early drift, so one touch is either a swipe or a tilt, never both. Mouse drag isn't supported.
- Hidden slides get `aria-hidden`. Arrows and dots are focusable buttons (Enter / Space).
- Zero slides render nothing; one slide renders it alone, with no controls.

## Known issues

1. **No arrow keys and no mouse drag.** Arrows, dots and touch swipe move it.
2. **Clones render each slide twice** (first and last), so heavy slides cost double.
3. **Fixed timing.** 0.525s with the default ease; not a prop, and `prefers-reduced-motion` isn't respected.
4. **Hidden slides stay focusable.** `aria-hidden` hides them from screen readers, but focusable content inside them is still in the tab order.
5. **Changing `slides` length while on a clone** can leave the position out of range until the next move.
6. **Swipe thresholds are copies of TiltedCard's.** If `HOLD_SLOP` / `HOLD_DELAY` change there, change `SWIPE_SLOP` / `SWIPE_WINDOW` here too.
