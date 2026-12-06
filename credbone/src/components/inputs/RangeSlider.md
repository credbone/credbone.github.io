# Range Slider

How the range slider works in `components/inputs/slider.tsx` (`CustomSlider`) and its companion `TickComponent.tsx`. Read this before touching either one or adding a slider.

## Files

- **`inputs/slider.tsx`:** `CustomSlider`, the slider itself.
- **`inputs/useIosRangeDrag.ts`:** iOS-only touch handling, used by `CustomSlider` (see How it works, 6).
- **`inputs/TickComponent.tsx`:** a row of tick marks. It's a separate scale you place next to a slider; nothing connects the two.
- **`styles/controls/inputs.css`** (the `range-slider` block): hides the native input and positions the tracks.
- **`template/RangeSlider.tsx`:** the demo page.

## Usage

```tsx
import CustomSlider from "../components/inputs/slider";

const [value, setValue] = useState(25);

<CustomSlider
  start={0}
  end={100}
  value={value}
  onValueChange={setValue}
  handlerProps={{ "data-background": "main", "data-color": "main-text" }}
  trackLeftProps={{ "data-background": "main" }}
  trackRightProps={{ "data-opacity": "10" }}
/>
```

It's fully controlled: it keeps no value of its own and renders whatever `value` it gets.

## Props

| Prop | Default | Effect |
|---|---|---|
| `start` / `end` | required | Min and max, passed to the native input |
| `value` | required | Current value |
| `onValueChange` | required | Called with a `number` on every input change |
| `step` | none (native `1`) | Native `step` |
| `handlerWidth` | `60` | Handle width in px, used as `data-length` and in the position formula |
| `edgeGap` | `0` | Insets the track area by `edgeGap / 2` on each side (can be negative) |
| `unit` | none | Text appended after the value on the handle |
| `showvalue` | `true` | Shows the value on the handle (`unit` still shows when it's off) |
| `label` | none | Text shown on the handle instead of the value and unit (both are hidden when it's set). Shown at the default weight, the value at 700. Also set as `aria-valuetext`. For a label that follows the value, map it yourself: `label={sizes[value]}` |
| `showValueOnDrag` | `false` | With `label` set, shows the value and unit instead while dragging, then goes back to the label on release |
| `handlerProps` | none | Attributes spread onto the handle, last, so they override its defaults |
| `trackLeftProps` / `trackRightProps` | none | Attributes spread onto each track, last |
| `fillProps` | none | Renders an extra fill bar from the start edge, `width: value%`, so it's empty at min and full at max. Passing it also widens the invisible input by `handlerWidth` (half off each side, clipped by `data-contain`), so the thumb center lands exactly on the fill edge: no drift, and tap-to-jump picks the value under the finger. The handle (and the track wrapper) is then centered on the fill edge (`left: calc(p% − handlerWidth/2)`), so a visible handle is half clipped at the ends. Same glide as the handle (`data-transition-prop="width"`, off while dragging). Not rendered unless passed. The consumer sets its look (background, height, radius, opacity). Used by the Grain demo |
| `disabled` | none | Native `disabled`: no dragging, tapping or keyboard. It doesn't dim anything, the caller does (`ConfigSlider` has its own `disabled` that does both) |
| `onDragStart` / `onDragEnd` | none | Called on press and release on the input |

## How it works

1. **Native input on top.** A real `<input type="range">` fills the slider at `opacity: 0` and takes all the input, so mouse, touch, keyboard and step snapping come from the browser. Its thumb is 30px tall and as wide as `handlerWidth`: the input sets `--range-slider-thumb-width` inline and the thumb rules in `inputs.css` read it (fallback `60px`). Because both use the same width, the browser's thumb position `p × (W − width)` equals the handle's `left`, so the hit area sits exactly under the handle at every value.
2. **Visual layers below**, all `pointer-events: none`:
   - **Handle:** `data-background="text"`, `data-color="main-background"`, height 30, `data-radius="40"`, showing the value and unit at weight 700.
   - **Tracks:** two 2px bars inside a wrapper that moves with the handle. The left one is attached at `right: 100%` and the right one at `left: 100%` (with `data-margin-left="5"`), so they stick out from either side of the handle. Each is 700px long (`data-min-length="700"`), and the outer `data-contain` clips them, so they look like they fill the slider up to the handle.
3. **Positioning.** Both the handle and the track wrapper use `left: calc(p% - handlerWidth * p)`, where `p` is the value as a fraction of the range. That's the same formula the browser uses for its own thumb, so the handle stays under the invisible thumb from edge to edge.
4. **Motion.** While not dragging, the handle and tracks carry `data-duration="2.25"` (0.225s) with `data-transition-prop="position"`, so a click on the track glides. While dragging the duration is removed, so the handle follows the pointer exactly. `isDragging` is set from `mousedown`/`touchstart` and `mouseup`/`touchend` listeners on the input.
5. **Pressed feedback.** `:active` on the slider nudges the handle text down 1px.
6. **iOS touch (`useIosRangeDrag`).** iOS Safari only drags a native range from its thumb, so a swipe that starts anywhere else scrolls the page instead, and a touch on the thumb blocks page scrolling even when the handle is invisible (ConfigSlider). `touch-action: pan-y` alone doesn't fix either. So on iOS only (`isIOS` from `react-device-detect`, which also covers iPads that report as a Mac) the input gets `data-pointer-event="none"`, the slider's root gets `data-touch-action="pan-y"`, and the hook owns all touch, listening on the root. The input stays for keyboard and VoiceOver. Every other platform gets no listeners and stays fully native, including rotated or transformed sliders.
   - **Direction lock:** the first 8px of travel decide. Mostly vertical: the touch is left to the browser and the page scrolls (natively, through `pan-y`). Mostly sideways: the hook takes the drag; `touchmove` is registered with `passive: false` so diagonal drift can't scroll the page mid-drag.
   - **Absolute position, like Android Chrome:** once the swipe locks, the value jumps to the touch point and then follows the finger, with the thumb center under it: `start + (x − box left − thumb/2) / (box width − thumb) × (end − start)`. On touch the handle is decoration: a swipe that starts on it behaves the same as one on the track (no kept offset). The value is snapped to `step` (native default `1`) and clamped. The box is the input's `getBoundingClientRect` at touch start (with `fillProps` the input is wider than the root, and the same formula stays correct) and the thumb width is scaled to match, so a scaled slider still maps correctly.
   - **Tap:** a touch that moves less than 8px sets the value at the tap point on release, with the same formula. Start, change and end happen together, so the handle glides there.
   - **Drag state:** the input gets no touches on iOS, so its own `touchstart`/`touchend` listeners never fire there. The hook calls the slider's drag start and end instead (on lock and release, or around a tap), which set `isDragging` and call `onDragStart` / `onDragEnd` with the latest props. `touchcancel` ends the drag too, so on iOS known issues 2 and 3 don't apply.

## TickComponent

```tsx
<TickComponent tickCount={21} majorEvery={5} heights={{ minor: 8, major: 18 }} />
```

| Prop | Default | Effect |
|---|---|---|
| `tickCount` | required | Number of ticks, spread with `space-between` |
| `majorEvery` | none | Every Nth tick (0, N, 2N…) gets the `major` height |
| `midEvery` | none | Every Nth tick that isn't major gets the `mid` height |
| `emphasizeEdges` | `true` | First and last ticks are major |
| `emphasizeCenter` | `true` | The middle tick (`floor(tickCount / 2)`) gets the `center` height |
| `heights` | `{ minor: 10, mid: 18, major: 20, center: 30 }` | Per-kind heights, merged over the defaults |
| any `data-*` | none | Spread onto the root, last, so they override its defaults (`data-align`, `data-opacity`…) |

Priority is center, then edges, then major, then mid, then minor. Heights are typed to the `data-height` values that exist in `control.css`, so an unsupported value is a type error. Ticks are 1px wide with `data-background="neutral-stable"`.

To line ticks up with a slider, inset the tick row by half the handle width so the first and last ticks sit under the handle's center at the ends.

## Patterns in use

- **Default** (`template/RangeSlider.tsx`, first example): neutral handle that shows the value and fills its container.
- **Primary color** (demo, temperature card): `main` handle and left track, right track at `data-opacity="10"`, with a `TickComponent` and labels above.
- **On dark surfaces** (demo): `data-theme="dark"` on the container; the default tokens adapt.
- **Outlined handle with unit** (demo, gauge card): `data-background="none"` + `data-border="inset-2"` on the handle, `unit="°"`.
- **Text label** (demo, size card): a 0–4 slider with `label={sizes[sizeIndex]}` showing XS…XL.
- **Handle as a window over a tick strip** (demo, "Deep Customization" section, four variants, each with its own value): text labels (Grain, Exposure, Warmth, Contrast) + `showValueOnDrag`, `handlerWidth={100}`, both tracks `data-background="none"`, ticks positioned absolutely behind the slider.
- **Filled bar** (demo, Grain): default 60px handle with `data-background="none"`, both tracks `data-background="none"`, and `fillProps` drawing a 40px rounded `neutral-light` fill from the left edge to the value. Label and value overlay the bar; decorative ticks sit behind it.
- **Elsewhere:** tool panels (ColorMixer, BlobGenerator, AvatarMaker, PathBuilder `SliderRow`, SimplePaint), `FontSizeControl`, and several template pages.

## Known issues

1. **Very narrow handles on iOS.** The thumb width now follows `handlerWidth` (fixed 2026-11-07; it used to be a fixed 60px, so the thumb and handle drifted apart). With a very small or `0` `handlerWidth`, the thumb has little or nothing to grab. Tap-to-position works on current iOS, so this is mostly a drag-comfort concern. For a filled look, prefer `fillProps` with a normal-width invisible handle over a 0-width handle. Also, passing `data-length` through `handlerProps` changes the visual width without the thumb, so always set the width through `handlerWidth`.
2. **Drag can get stuck.** Release is only caught by `mouseup`/`touchend` on the input. Releasing outside it leaves `isDragging` true, so the glide transition stays off and `onDragEnd` never fires. There's no `touchcancel` either.
3. **Stale drag callbacks.** The listener `useEffect` has `[]` deps, so `onDragStart` / `onDragEnd` stay the first render's versions.
4. **Tracks are 700px long.** A slider wider than about 700px plus the handle shows a gap at the far end of a track.
5. **Asymmetric track gap.** The right track has `data-margin-left="5"`, the left one has no margin (its `data-margin-right` is commented out). So `trackLeftProps={{ "data-margin-right": "0" }}` in the demo does nothing.
6. **Accessibility:** no visible focus state (the input is invisible and the handle doesn't react to focus), no way to pass `aria-label`, and no `aria-valuetext`, so screen readers don't hear `unit`.
7. **Division by zero.** `start === end` gives `NaN` as the position.
8. **Legacy styling.** The CSS targets `[data-name="range-slider…"]` selectors, which the house rules don't allow for new code. The block also declares `position` twice, and has commented-out rules and an empty `@media` block. The `edgeGap` comment mentions a `Math.abs` the code doesn't use.

9. **iOS touch is horizontal only.** `useIosRangeDrag` reads only the finger's horizontal position, and the native input gets no touches on iOS. So on iOS a rotated slider can't be dragged along its length (a swipe along a 90° slider scrolls the page), and taps and drags on any rotated slider land on the wrong value. Keyboard still works. Confirmed working on iOS 2026-12-06 (swipe, tap, vertical scroll over ConfigSlider).

A likely fix for 1, 2 and 3 together: switch to pointer events with pointer capture (or listen for release on `window`), keep the callbacks in refs, and size the thumb from `handlerWidth` through a CSS variable set on the slider.

## TODO

1. **Haptic tick on snap.** Add a `vibrate?: boolean` prop (default `true`) that fires one very short pulse each time the value snaps to a new step while dragging.
   - In `handleChange`, pulse only when the new value differs from the last one (kept in a ref), so moving within a step does nothing.
   - Use `navigator.vibrate?.(5)`, the same short tick as `navigation.tsx`. It does nothing on iOS Safari and desktop.
   - Keep at least 30ms between pulses (last pulse time kept in a ref, read with `performance.now()`), so a fast sweep across a long range ticks quickly instead of buzzing nonstop. Refs only, no extra state or re-renders.
   - Pulse only while `isDragging`, so keyboard arrows and programmatic value changes stay silent. Known issue 2 (stuck drag) can let a keyboard change pulse after a release outside the slider; the pointer-events fix covers this too.
   - Add the prop to the Props table when it's done.
