import { COLORS, styles } from "../lib/theme";
import CalorieRing from "../components/CalorieRing";
import MacroBar from "../components/MacroBar";
import TallyMarks from "../components/TallyMarks";

export default function DashboardTab({ todayTotals, goals, todayExercises, todaySets }) {
  return (
    <div>
      <div style={{ ...styles.card, marginBottom: "16px" }}>
        <CalorieRing consumed={todayTotals.calories} goal={goals.calories} />
        <div style={{ marginTop: "18px" }}>
          <MacroBar label="Protein" value={todayTotals.protein} goal={goals.protein} color={COLORS.olive} />
          <MacroBar label="Carbs" value={todayTotals.carbs} goal={goals.carbs} color={COLORS.brass} />
          <MacroBar label="Fat" value={todayTotals.fat} goal={goals.fat} color={COLORS.rust} />
        </div>
      </div>

      <div style={styles.card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
          <span style={styles.label}>Today's training</span>
          {todaySets > 0 && <TallyMarks n={todaySets} color={COLORS.olive} />}
        </div>
        {todayExercises.length === 0 ? (
          <div style={{ fontSize: "13px", color: COLORS.chalkDim }}>No exercises logged yet today.</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {todayExercises.map((ex) => (
              <div key={ex.id} style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                <span>{ex.name}</span>
                <span style={{ ...styles.mono, color: COLORS.chalkDim }}>{ex.sets.length} sets</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
