import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { COLORS, styles } from "../lib/theme";
import { todayStr } from "../lib/dates";

const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

function pad(n) {
  return String(n).padStart(2, "0");
}

function buildMonthGrid(year, month) {
  const first = new Date(year, month, 1);
  const startDow = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(`${year}-${pad(month + 1)}-${pad(d)}`);
  }
  return cells;
}

export default function CalendarTab({ workoutLog, foodLog, onSelectDate }) {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selected, setSelected] = useState(null);

  const cells = buildMonthGrid(year, month);
  const monthLabel = new Date(year, month, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const gymDaysThisMonth = cells.filter((d) => d && (workoutLog[d] || []).length > 0).length;

  const goPrev = () => {
    if (month === 0) { setYear(year - 1); setMonth(11); } else { setMonth(month - 1); }
  };
  const goNext = () => {
    if (month === 11) { setYear(year + 1); setMonth(0); } else { setMonth(month + 1); }
  };

  const selectedExercises = selected ? workoutLog[selected] || [] : [];
  const selectedFood = selected ? foodLog[selected] || [] : [];
  const selectedCalories = selectedFood.reduce((s, e) => s + e.calories, 0);

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
        <button onClick={goPrev} style={{ ...styles.btnGhost, padding: "8px 10px" }} aria-label="Previous month">
          <ChevronLeft size={16} />
        </button>
        <div style={{ ...styles.display, fontSize: "20px" }}>{monthLabel}</div>
        <button onClick={goNext} style={{ ...styles.btnGhost, padding: "8px 10px" }} aria-label="Next month">
          <ChevronRight size={16} />
        </button>
      </div>

      <div style={{ ...styles.card, marginBottom: "16px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "12px" }}>
          <span style={styles.label}>Gym days this month</span>
          <span style={{ ...styles.mono, fontSize: "18px" }}>{gymDaysThisMonth}</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "4px", marginBottom: "6px" }}>
          {DAY_LABELS.map((l, i) => (
            <div key={i} style={{ textAlign: "center", fontSize: "11px", color: COLORS.chalkDim, textTransform: "uppercase" }}>
              {l}
            </div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "4px" }}>
          {cells.map((d, i) => {
            if (!d) return <div key={i} />;
            const hasWorkout = (workoutLog[d] || []).length > 0;
            const hasFood = (foodLog[d] || []).length > 0;
            const isToday = d === todayStr();
            const isSelected = d === selected;
            const dayNum = Number(d.slice(-2));
            return (
              <button
                key={i}
                onClick={() => setSelected(d)}
                style={{
                  aspectRatio: "1",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "3px",
                  background: isSelected ? COLORS.surface2 : "transparent",
                  border: isToday ? `1px solid ${COLORS.brass}` : `1px solid transparent`,
                  borderRadius: "6px",
                  color: COLORS.chalk,
                  cursor: "pointer",
                  padding: "2px",
                }}
              >
                <span style={{ fontSize: "13px", ...styles.mono }}>{dayNum}</span>
                <span style={{ display: "flex", gap: "3px", height: "5px" }}>
                  {hasWorkout && <span style={{ width: "5px", height: "5px", borderRadius: "50%", background: COLORS.olive }} />}
                  {hasFood && <span style={{ width: "5px", height: "5px", borderRadius: "50%", background: COLORS.rust }} />}
                </span>
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: "16px", marginTop: "12px", fontSize: "11px", color: COLORS.chalkDim }}>
          <span style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: COLORS.olive, display: "inline-block" }} /> Gym
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: COLORS.rust, display: "inline-block" }} /> Food logged
          </span>
        </div>
      </div>

      {selected && (
        <div style={styles.card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
            <span style={{ ...styles.display, fontSize: "18px" }}>
              {new Date(selected + "T00:00:00").toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}
            </span>
            <button onClick={() => onSelectDate(selected)} style={{ ...styles.btnGhost, fontSize: "12px", padding: "6px 10px" }}>
              Open day
            </button>
          </div>

          {selectedExercises.length === 0 ? (
            <div style={{ fontSize: "13px", color: COLORS.chalkDim, marginBottom: "8px" }}>No workout logged.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginBottom: "10px" }}>
              {selectedExercises.map((ex) => (
                <div key={ex.id} style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                  <span>{ex.name}</span>
                  <span style={{ ...styles.mono, color: COLORS.chalkDim }}>{ex.sets.length} sets</span>
                </div>
              ))}
            </div>
          )}

          <div style={{ fontSize: "12px", color: COLORS.chalkDim, borderTop: `1px solid ${COLORS.steel}`, paddingTop: "8px" }}>
            {selectedFood.length > 0 ? `${Math.round(selectedCalories)} kcal logged` : "No food logged."}
          </div>
        </div>
      )}
    </div>
  );
}