# Fix Barcode Scanner Camera Permission

## Problem
When clicking the camera button to scan a barcode, nothing happens and the browser never asks for camera permission. The `BarcodeScanner.jsx` component renders a decorative Camera icon with no click handler, while the actual `Html5QrcodeScanner` UI is separate and confusing to interact with.

## Root Cause
`src/components/BarcodeScanner.jsx` renders a custom styled div with a `Camera` icon that looks clickable but has **no onClick handler**. The actual scanner (`Html5QrcodeScanner`) renders its own UI separately in a `#qr-reader` div below it. Users click the Camera icon expecting it to scan — nothing happens.

## Solution
Replace `Html5QrcodeScanner` (high-level, owns its own UI) with `Html5Qrcode` (low-level, full control). Build a clear, minimal UI that explicitly handles camera activation and permission.

## File to Edit
- `src/components/BarcodeScanner.jsx`

## Changes

### Replace `Html5QrcodeScanner` with `Html5Qrcode`

**Current flow:**
1. Component mounts → creates `Html5QrcodeScanner` which renders its own UI (dropdown + scan button) into `#qr-reader`
2. User sees a decorative Camera icon (no click handler) AND the scanner's native UI below it
3. Confusion → user clicks Camera icon → nothing happens

**New flow:**
1. Component mounts → shows a clear "Start Camera" button
2. User taps button → `Html5Qrcode.start()` is called → browser prompts for camera permission
3. Camera preview appears in a div → scanning runs continuously
4. On success → callback fires, camera stops
5. On permission denial or error → falls back to manual entry input

### New Component Structure

```
<div>
  {/* Camera toggle area */}
  {not scanning yet →}
    <button onClick={startCamera} style={...}>
      <Camera size={16} /> Start camera
    </button>

  {scanning →}
    <div style={scanner container with border}>
      <div id="qr-reader" style={full width, 200px height} />
      <button onClick={stopCamera} style={stop button overlay}>
        <X size={14} />
      </button>
    </div>

  {/* Manual entry toggle - same as before */}
  <button onClick={toggle manual}>Enter code manually</button>
  {showManual && <input ... />}

  {/* Hidden native input - keep as backup */}
  <input type="file" accept="image/*" capture="environment" ... />
</div>
```

### Key Implementation Details

1. **Import `Html5Qrcode`** instead of `Html5QrcodeScanner`:
   ```js
   import { Html5Qrcode } from "html5-qrcode";
   ```

2. **Use `useRef` for the instance** (not `useMemo`):
   ```js
   const scannerRef = useRef(null);
   ```

3. **`startCamera` function** — creates `Html5Qrcode`, starts with proper config:
   ```js
   const startCamera = async () => {
     if (!scannerRef.current) {
       scannerRef.current = new Html5Qrcode("qr-reader");
     }
     await scannerRef.current.start(
       { facingMode: "environment" },
       { fps: 10, qrbox: { width: 250, height: 150 }, aspectRatio: 1.5 },
       (decodedText) => { onResult(decodedText); stopCamera(); },
       () => {} // ignore errors during scanning
     );
     setScanning(true);
   };
   ```

4. **`stopCamera` function** — stops and cleans up:
   ```js
   const stopCamera = async () => {
     if (scannerRef.current) {
       try { await scannerRef.current.stop(); } catch {}
     }
     setScanning(false);
   };
   ```

5. **Cleanup on unmount**:
   ```js
   useEffect(() => {
     return () => { if (scannerRef.current) scannerRef.current.stop().catch(() => {}); };
   }, []);
   ```

6. **Remove** the old `useEffect` that creates `Html5QrcodeScanner` and the `useMemo` for config.

7. **Remove** the decorative Camera icon div and replace with the functional button.

## What Stays the Same
- `manual` / `manualCode` / `inputRef` / `showManual` logic for manual entry
- Hidden native file input as backup
- `onResult` callback interface
- Props interface (`onResult`, `onManualEntry`, `onClose`)
- `triggerNativeScan` function

## Verification
1. Run `npm run build` — no errors
2. Manual test: open app → Food tab → tap "Scan barcode" → tap "Start Camera" → browser should prompt for camera permission
3. Manual test: deny permission → should see error state, manual entry still works
4. Manual test: grant permission → camera preview appears, scanning works, barcode is decoded
5. Manual test: tap stop button → camera stops, returns to "Start Camera" state
