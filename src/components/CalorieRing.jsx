import { COLORS } from "../lib/theme";

export default function CalorieRing({ consumed, goal }) {
  const pct = goal > 0 ? Math.min(1, consumed / goal) : 0;
  const r = 70;
  const c = 2 * Math.PI * r;
  const remaining = goal - consumed;

  return (
    <div style={{ position: "relative", width: "168px", height: "168px", margin: "0 auto" }}>
      <svg width="168" height="168" viewBox="0 0 168 168">
        <circle cx="84" cy="84" r={r} fill="none" stroke={COLORS.steel} strokeWidth="10" />
        <circle
          cx="84"
          cy="84"
          r={r}
          fill="none"
          stroke={consumed > goal ? COLORS.red : COLORS.rust}
          strokeWidth="10"
          strokeDasharray={`${c * pct} ${c}`}
          strokeLinecap="butt"
          transform="rotate(-90 84 84)"
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "34px", lineHeight: 1 }}>
          {Math.round(Math.abs(remaining)).toLocaleString()}
        </div>
        <div
          style={{
            fontSize: "11px",
            color: COLORS.chalkDim,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            marginTop: "4px",
          }}
        >
          {remaining >= 0 ? "kcal left" : "kcal over"}
        </div>
      </div>
    </div>
  );
}
