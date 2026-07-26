import { useState, useRef, useCallback, useEffect } from "react";
import { Camera, CameraOff, Loader2 } from "lucide-react";
import { COLORS, styles } from "../lib/theme";
import { lookupBarcode } from "../lib/foodApi";

export default function BarcodeScanner({ onSelect }) {
  const [scanning, setScanning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const scannerRef = useRef(null);
  const runningRef = useRef(false);

  const startScanner = useCallback(async () => {
    setError(null);
    setLoading(true);

    try {
      const { Html5Qrcode } = await import("html5-qrcode");

      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode("barcode-reader");
      }

      const scanner = scannerRef.current;

      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 150 }, aspectRatio: 1.5 },
        async (decodedText) => {
          if (!runningRef.current) return;
          runningRef.current = false;

          try {
            await scanner.stop();
          } catch {}

          setScanning(false);
          setLoading(true);

          try {
            const food = await lookupBarcode(decodedText);
            if (food) {
              onSelect(food);
            } else {
              setError(`No product found for barcode: ${decodedText}`);
            }
          } catch (err) {
            setError(err.message);
          } finally {
            setLoading(false);
          }
        },
        () => {}
      );

      runningRef.current = true;
      setScanning(true);
    } catch (err) {
      setError(err.message || "Failed to start camera");
    } finally {
      setLoading(false);
    }
  }, [onSelect]);

  const stopScanner = useCallback(async () => {
    if (scannerRef.current && runningRef.current) {
      runningRef.current = false;
      try {
        await scannerRef.current.stop();
      } catch {}
      try {
        scannerRef.current.clear();
      } catch {}
      scannerRef.current = null;
    }
    setScanning(false);
  }, []);

  useEffect(() => {
    return () => {
      if (scannerRef.current && runningRef.current) {
        runningRef.current = false;
        scannerRef.current.stop().then(() => {
          scannerRef.current?.clear();
          scannerRef.current = null;
        }).catch(() => {
          scannerRef.current = null;
        });
      }
    };
  }, []);

  return (
    <div>
      <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
        {!scanning ? (
          <button
            style={{ ...styles.btnPrimary(COLORS.rust), flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}
            onClick={startScanner}
            disabled={loading}
          >
            {loading ? <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> : <Camera size={16} />}
            Start Scanner
          </button>
        ) : (
          <button
            style={{ ...styles.btnGhost, flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", color: COLORS.red }}
            onClick={stopScanner}
          >
            <CameraOff size={16} />
            Stop Scanner
          </button>
        )}
      </div>

      <div
        style={{
          position: "relative",
          width: "100%",
          borderRadius: "8px",
          overflow: "hidden",
          background: COLORS.bg,
          display: scanning ? "block" : "none",
        }}
      >
        <div id="barcode-reader" style={{ width: "100%" }} />
      </div>

      {!scanning && !loading && !error && (
        <div style={{ fontSize: "12px", color: COLORS.chalkDim, textAlign: "center", padding: "16px" }}>
          Tap "Start Scanner" to scan a product barcode with your camera
        </div>
      )}

      {error && (
        <div style={{ fontSize: "12px", color: COLORS.red, marginTop: "8px", padding: "8px", background: COLORS.bg, borderRadius: "6px" }}>
          {error}
        </div>
      )}
    </div>
  );
}
