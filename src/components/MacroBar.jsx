import { COLORS } from "../lib/theme";

export default function MacroBar({ label, value, goal, color }) {
  const pct = goal > 0 ? Math.min(1, value / goal) : 0;
  return (
    <div style={{ marginBottom: "12px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "5px" }}>
        <span style={{ color: COLORS.chalkDim, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</span>
        <span style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
          {Math.round(value)}
          <span style={{ color: COLORS.chalkDim }}> / {goal}g</span>
        </span>
      </div>
      <div
        style={{
          height: "8px",
          background: COLORS.bg,
          borderRadius: "4px",
          overflow: "hidden",
          border: `1px solid ${COLORS.steel}`,
        }}
      >
        <div style={{ width: `${pct * 100}%`, height: "100%", background: color }} />
      </div>
    </div>
  );
}
