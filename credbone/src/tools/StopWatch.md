# StopWatch

How the stopwatch in `tools/StopWatch.tsx` works. Read this before touching it. It's shown as one of the quick demos (`template/quickDemos.tsx`).

## What it does

An analog dial with one hand (one turn per minute), a digital readout below it, Start / Stop / Resume, Lap and Reset, and a lap list that opens in a popover (bottom sheet on phones).

## Parts

Stacked inside the square (`data-ratio="1:1"`) dial group, bottom to top:

1. **`MinuteArc`:** an ember band at 20% under the outer tick ring, from 12 o'clock to the hand. It empties at the top of each minute.
2. **`Dial`:** the static face in one SVG. Long ticks every 30° (60% opacity), short ticks every 5° (30%), and the ember digit ring: short ticks and the digits 1–6 every 60°, with 6 at the top (×10 seconds).
3. **Hand:** `SvgTimerHand` from `components/icon/svgRes.tsx`, the only part still drawn as a fixed path.

All three use the same `0 0 320 320` viewBox, centered at 160,160.

## Dial geometry

- Everything is generated from the constants at the top of the file, like `components/dashboard/GaugeZoom.tsx`: `point(deg, radius)` (0° is 12 o'clock, clockwise) and `tickLine(deg, spec)`. Tick and digit arrays are built once, at module load.
- Ticks are `<line>` with round caps, shortened by half their width so the drawn ends land on the given radii.
- Digits are `<text>` in Gilroy, sized in viewBox units (`DIGIT_SIZE`), not `--text`, so they scale with the dial. `dy="0.35em"` centers them on their point.
- Colors are tokens: `currentColor` for the ticks and hand, `data-stroke` / `data-fill="ember"` for the digit ring and the arc.
- `Dial` is memoized and has no props. `MinuteArc` only re-renders when the angle changes, about 6 times a second.

## Time and motion

- **One clock:** `elapsed` = `baseElapsedRef` + time since `startedAtRef`, both from `Date.now()`. The readout, the hand and the arc all derive from it, so they can't drift apart.
- **Loop:** `requestAnimationFrame` while running. It pauses in a background tab; the time is still right on return.
- **Hand angle:** `Math.floor(elapsed / HAND_STEP_MS)`, whole degrees (1° per 1/6 s), set as an inline `rotate()`. It's cumulative and never wraps at 360, so the hand never sweeps backwards. No transition.
- **Reset:** clears the time and laps and bumps `resetKey`, which remounts the hand and replays the shared `reset` keyframe (`styles/controls/animation.css`: 180° to 0° with a bounce, 0.3s). The keyframe overrides the inline angle while it plays. It also plays on first load.

## Design decisions

Less is more: the dial stays minimal. Tried and taken out:

- **Lap marks on the dial** (ember dots, then notches across the outer ring).
- **Split-seconds hand:** a 30% copy of the hand at the latest lap. Left commented out (`SplitHand` and its use in the dial) in case it comes back.
- **Curved labels** ("SPLIT" / "SECONDS" via `<textPath>`) between the digits.
- **Flyback reset** (a transition back to 12 the shorter way). The old bounce keyframe was preferred, jump included.

## Known issues

1. **The reset bounce always starts at 180°,** so the hand jumps to 6 o'clock first, wherever it was.
2. **Starting within 0.3s of a reset:** the bounce still overrides the hand until it ends.
3. **The dial shows seconds only.** After a minute, the minutes are only in the readout.
4. **The whole component re-renders every frame** while running (readout, buttons, lap opener). Only `Dial` and `MinuteArc` are protected by memo.
5. **Laps aren't kept** across a reload.
6. **Digit size and radius** (`DIGIT_SIZE` 24, `DIGIT_RADIUS` 97) were estimated from the old outline glyphs and are tuned by eye.
7. **`isPaused`** is computed but not used.
