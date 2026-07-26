# Hide Finish Button at Top, Show at Bottom

## Goal
The "Finish workout" button should be hidden when the user is at the top of the workout page and only appear when they scroll down to the bottom.

## Approach
Use an `IntersectionObserver` on a thin sentinel `<div>` placed just before the Finish button. When the sentinel is visible in the viewport (meaning the user has scrolled far enough to see the bottom content), the button appears. When it's not visible (user is at the top), the button is hidden.

## Changes — `src/components/ActiveWorkout.jsx`

### 1. Add state and ref (after existing state declarations, ~line 35)
```jsx
const [showFinish, setShowFinish] = useState(false);
const finishSentinelRef = useRef(null);
```

### 2. Add IntersectionObserver effect (after existing effects, ~line 44)
```jsx
useEffect(() => {
  const el = finishSentinelRef.current;
  if (!el) return;
  const observer = new IntersectionObserver(
    ([entry]) => setShowFinish(entry.isIntersecting),
    { threshold: 0 }
  );
  observer.observe(el);
  return () => observer.disconnect();
}, []);
```

### 3. Replace Finish button block (lines 354–372)
Add a sentinel div before the button and wrap the button in a conditional:

```jsx
{/* Sentinel — detects when bottom content is in view */}
<div ref={finishSentinelRef} style={{ height: "1px" }} />

{showFinish && (
  <button
    onClick={handleFinish}
    style={{
      ...styles.btnPrimary(COLORS.rust),
      position: "sticky",
      bottom: "56px",
      width: "100%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      padding: "14px",
      fontSize: "15px",
      zIndex: 10,
    }}
  >
    <Flag size={16} /> Finish workout
  </button>
)}
```

## Why this works
- Sentinel is placed after the "Add exercise" card, right before the Finish button
- When user is at the top of a long workout, the sentinel is below the fold → `isIntersecting = false` → button hidden
- When user scrolls down past exercises, the sentinel enters the viewport → `isIntersecting = true` → button appears with `sticky` positioning
- If workout fits on one screen, sentinel is visible from the start → button always shown (correct behavior)
- The `paddingBottom: "80px"` on the root div still ensures content isn't hidden when the button sticks

## No other file changes needed
