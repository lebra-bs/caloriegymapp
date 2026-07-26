import { useState } from "react";
import { Trash2 } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { COLORS, styles } from "../lib/theme";
import { todayStr, formatDateLabel } from "../lib/dates";
import EmptyState from "../components/EmptyState";

export default function ProgressTab({ bodyweightLog, addWeight, removeWeight }) {
  const [w, setW] = useState("");
  const sorted = [...bodyweightLog].sort((a, b) => (a.date < b.date ? -1 : 1));
  const chartData = sorted.map((e) => ({ date: e.date.slice(5), weight: e.weight }));

  const submit = () => {
    if (!w) return;
    addWeight({ date: todayStr(), weight: Number(w) });
    setW("");
  };

  return (
    <div>
      <div style={{ ...styles.card, marginBottom: "16px" }}>
        <span style={styles.label}>Log bodyweight (today)</span>
        <div style={{ display: "flex", gap: "8px" }}>
          <input style={styles.input} placeholder="kg" inputMode="numeric" value={w} onChange={(e) => setW(e.target.value)} />
          <button style={{ ...styles.btnPrimary(COLORS.brass), whiteSpace: "nowrap" }} onClick={submit}>
            Log
          </button>
        </div>
      </div>

      {chartData.length >= 2 ? (
        <div style={{ ...styles.card, marginBottom: "16px", height: "220px" }}>
          <span style={styles.label}>Bodyweight trend</span>
          <ResponsiveContainer width="100%" height="85%">
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid stroke={COLORS.steel} strokeDasharray="3 3" />
              <XAxis dataKey="date" stroke={COLORS.chalkDim} fontSize={11} tickLine={false} />
              <YAxis stroke={COLORS.chalkDim} fontSize={11} tickLine={false} domain={["dataMin - 2", "dataMax + 2"]} />
              <Tooltip
                contentStyle={{ background: COLORS.surface2, border: `1px solid ${COLORS.steel}`, borderRadius: "6px", fontSize: "12px" }}
                labelStyle={{ color: COLORS.chalk }}
              />
              <Line type="monotone" dataKey="weight" stroke={COLORS.brass} strokeWidth={2} dot={{ r: 3, fill: COLORS.brass }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <EmptyState text="Log at least two bodyweight entries to see a trend." />
      )}

      {sorted.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <span style={styles.label}>History</span>
          {sorted
            .slice()
            .reverse()
            .map((e, i) => (
              <div key={i} style={{ ...styles.card, padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "13px", color: COLORS.chalkDim }}>{formatDateLabel(e.date)}</span>
                <span style={styles.mono}>{e.weight} kg</span>
                <button
                  onClick={() => removeWeight(i, sorted)}
                  style={{ background: "none", border: "none", color: COLORS.chalkDim, cursor: "pointer" }}
                  aria-label="Remove weight entry"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
