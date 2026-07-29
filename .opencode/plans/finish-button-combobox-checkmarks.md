# Fix: Finish Button Location + Checkmark per Set

## Goal
1. Move Finish button to the floating timer bar (top-right) so it doesn't block the exercise combobox dropdown
2. Add toggleable checkmarks to each set row for gym progress tracking

## File Changed
- `src/components/ActiveWorkout.jsx`

---

## Change 1: Move Finish Button to Timer Bar

**Remove:**
- `showFinish` state and `finishSentinelRef` (lines 37-38)
- `IntersectionObserver` effect (~line 46)
- The sentinel `<div ref={finishSentinelRef} />` (~line 368)
- The sticky Finish button (~lines 370-389)
- `paddingBottom: "80px"` on root div

**Add:** A Finish flag icon button in the floating timer bar, next to the minimize button:

```
┌──────────────────────────────┐
│ 12:34  [⏸]  [−]  [🏁]       │  ← floating timer bar (top-right)
└──────────────────────────────┘
```

The Finish button calls `setFinished(true)` just like the old bottom button did.

**Result:** The fixed timer bar (`z-index: 15`) already contains pause/play and minimize. Add a Finish flag there. No sticky button at the bottom — the combobox dropdown has no obstruction.

---

## Change 2: Checkmark per Set

### Data model
Each `set` object gets a `done` field (boolean, defaults to `false`).

### Initialization
When initializing from `setConfig`:
```js
sets: sets.map((s) => ({ id: uid(), reps: s.reps, weight: s.weight || 0, done: false })),
```

When adding a new set mid-workout (in `addSet`):
```js
sets: [...e.sets, { id: uid(), reps: ..., weight: ..., done: false }],
```

When adding a new exercise mid-workout:
```js
sets: [{ id: uid(), reps: 10, weight: 0, done: false }]
```

### Toggle function
```js
const toggleSetDone = (exId, setId) => {
  setExercises((prev) =>
    prev.map((e) => {
      if (e.id !== exId) return e;
      return { ...e, sets: e.sets.map((s) => (s.id === setId ? { ...s, done: !s.done } : s)) };
    })
  );
};
```

### UI — each set row
Replace current:
```
Set 1  [10] × [80] kg  [×]
```

With:
```
[○ / ✓]  Set 1  [10] × [80] kg  [×]
```

- Not done: circle icon (or unchecked square), normal text color
- Done: check icon, dimmed text color (#9C9890 → #5A5862), strikethrough on the set label

The toggle button is a small icon button before the "Set N" label.

### Style for completed
```jsx
<span style={{
  color: st.done ? COLORS.steelLight : COLORS.chalkDim,
  minWidth: "40px",
  textDecoration: st.done ? "line-through" : "none",
}}>
  Set {i + 1}
</span>
```

And the checkmark button:
```jsx
<button onClick={() => toggleSetDone(ex.id, st.id)} style={{ background: "none", border: "none", cursor: "pointer", color: st.done ? COLORS.olive : COLORS.chalkDim, padding: "4px 2px" }}>
  {st.done ? <Check size={14} /> : <Circle size={14} />}
</button>
```

Import `Check` and `Circle` from lucide-react.

---

## Summary of edits (one file)

### In `src/components/ActiveWorkout.jsx`:

1. **Imports**: Add `Check`, `Circle` icons. Remove unused `useRef`? No, keep it — `savedTimerRef` still used.
2. **State removal**: Remove `showFinish`, `finishSentinelRef`
3. **Effect removal**: Remove IntersectionObserver effect
4. **Timer bar**: Add Finish flag button next to minimize button
5. **Set row**: Add checkmark toggle button, dim + strikethrough on done
6. **Init data**: Add `done: false` to all set creation points
7. **Sentinel + sticky button**: Remove entirely
8. **paddingBottom**: Remove `paddingBottom: "80px"` from root div
9. **Add toggleSetDone function**

---

## Verification
- `npm run build` — no errors
- Manual: combobox dropdown no longer blocked by sticky Finish button
- Manual: tap circle → becomes checkmark, set dims
- Manual: tap checkmark → reverts to circle
- Manual: Finish flag in timer bar triggers completion overlay
