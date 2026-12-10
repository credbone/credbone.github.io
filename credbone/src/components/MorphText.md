# Morph Text

How the gooey text morph in `components/MorphText.tsx` works. Read this before touching it or adding one.

## What it does

When `text` changes, the old string melts into the new one. Both strings are stacked and cross-blurred, then run together through an SVG alpha-threshold filter, so the blurred shapes merge like liquid instead of crossfading. On first mount it morphs in from empty. Demo: `template/MorphTextPropsDemo.tsx`, on the Miscellaneous page (`#morph-text`).

## Parts

1. **Root:** a `<group data-width="auto" data-wrap="no">`. Gets the `filter: url(#…)` while morphing. It has to be block-level: an inline `<text>` root put the absolute outgoing layer on a different line box, so it sat higher or lower and the text jumped (visible with the hero font).
2. **Filter:** a 0×0 inline `<svg>` holding one `feColorMatrix`. Its id comes from `useId()` (colons stripped), so instances don't clash.
3. **In-layer:** a `<text>` in flow with the new string. Only this layer sizes the component, so nothing next to it shifts.
4. **Out-layer:** a `<text>`, absolute and `aria-hidden`, with the outgoing string. `align="start"` pins it with `data-left="0"`. `align="center"` uses `data-align-center="x"`.

No CSS of its own. Everything uses existing attributes.

## Usage

```tsx
<text data-text-clamp="64" data-weight="700">
  <MorphText text={word} duration={1000} align="center" />
</text>
```

## Props

| Prop | Default | Meaning |
|---|---|---|
| `text` | | The string to show. A change morphs the previous one into it. |
| `duration` | `1000` | Ms for one morph. Read when a morph starts, so changing it never replays the current one. |
| `easing` | `"linear"` | `"linear"`, `"out"` or `"in-out"`. The same curves as Count (`easings`, exported from `Counter.tsx`). Read when a morph starts. |
| `align` | `"start"` | How the outgoing text lines up with the incoming one. Match the surrounding text alignment. |
| `appear` | `true` | Morph in from empty on mount. `false` shows the first text as is (no morph, no `onComplete`). Read on mount only. Later changes always morph. |
| `onComplete` | | Called once each morph settles, including the instant reduced-motion swap. Not called when the text didn't change. Held in a ref, so a new function identity never restarts a morph. |

## How it moves

- **Trigger:** only a `text` change starts a morph (the effect depends on `text` and the filter id).
- **Loop:** `requestAnimationFrame`. Each frame it writes `blur()` and `opacity` straight to the layers through refs, so nothing re-renders. The curve comes from the inspiration snippet. Blur is `8 / share − 8`, capped at `MAX_BLUR` (20px), and opacity is `share^0.4`.
- **Threshold:** alpha `× 255`, pivoting at 0.55, so pixels above ~55% opacity go solid and the rest vanish. Constants: `THRESHOLD_SLOPE`, `THRESHOLD_PIVOT`.
- **Relaxing:** once the eased share passes `RELAX_FROM` (80%), the matrix is rewritten per frame. The slope shrinks geometrically around the pivot to identity, so anti-aliased edges come back gradually. Settling then drops the filter, and the hand-off is seamless.
- **Interruptions:** a new `text` mid-morph keeps whichever layer is more visible as the outgoing one, starting from its current share (`outStart`). No pop.
- **StrictMode:** if the effect re-runs mid-morph on the same text, it resumes from `progress`.
- **No flash:** the effect is a layout effect, so the outgoing string and the first frame's styles land before paint.
- **Reduced motion:** with `prefers-reduced-motion`, or `duration <= 0`, the text swaps instantly.

## Demo

`template/MorphTextPropsDemo.tsx`, built like CountPropsDemo. Section `#morph-text` sits between Count and Ripple on the Miscellaneous page.

- **Preview:** 300px tall, centered, `data-text-clamp="64"` at weight 700, `align="center"`. It uses the regular font on purpose: the hero font was tried on Words and dropped, because the demo reads more seamless in one font.
- **Presets:** Words (Morph, Melt, Transform, Flow; one long word to show the width change), Temperature (22°, 72°, -4°, 31°), Countdown (3, 2, 1, Go).
- **Columns:**
  1. Preset, a note, Copy Parameters and Reset
  2. Duration and Hold sliders
  3. Easing select
- **Cycling:** `onComplete` drives it, with Hold timed from each settled morph (see Known issues).
- **Copy Parameters:** copies the current `text` plus any non-default `duration`/`easing`, and `align="center"`.

## Known issues / not done

- **Safari:** CSS `filter: url(#id)` on HTML elements has had bugs there. It hasn't been checked in the browser yet.
- **Thin weights:** blur and threshold can break thin strokes (weight 300 at display sizes). Tune the blur constant or `THRESHOLD_PIVOT` if strokes break apart.
- **Filter region:** set to −50%/200% of the root. Very large text with long blur could still clip at the edges.
- **Screen readers:** a change isn't announced. If it should be, the caller adds `aria-live` around it.
- **Weather widget:** it was tried there to replace the count-down on temperature, then reverted at the user's request. It isn't used in the widget.
- **Demo cycling:** `onComplete` bumps a counter, and an effect then waits for Hold before stepping to the next text. If the next text equals the one shown, no morph runs and the cycle stalls. The preset lists never put the same text twice in a row, so this can't happen there.
- **Deliberately not exposed:** `blur` (the max blur) was offered as a prop and not chosen. The threshold slope/pivot stay internal constants, because they break the look easily.
