import { useState } from "react";
import { Pencil } from "lucide-react";
import { COLORS, styles } from "../lib/theme";
import CalorieRing from "../components/CalorieRing";
import MacroBar from "../components/MacroBar";
import RoutineEditor from "../components/RoutineEditor";

export default function DashboardTab({ todayTotals, goals, todayExercises, todaySets, routines, saveRoutines }) {
  const [editingRoutine, setEditingRoutine] = useState(null);

  const routineGroups = [];

  if (todayExercises.length > 0) {
    const grouped = {};
    todayExercises.forEach((ex) => {
      if (ex.routineId) {
        if (!grouped[ex.routineId]) {
          grouped[ex.routineId] = { routineId: ex.routineId, routineName: ex.routineName, exercises: [] };
        }
        grouped[ex.routineId].exercises.push(ex);
      }
    });
    Object.values(grouped).forEach((g) => routineGroups.push(g));
  }

  const handleSaveRoutine = (routine) => {
    const existing = routines.findIndex((r) => r.id === routine.id);
    if (existing >= 0) {
      saveRoutines(routines.map((r, i) => (i === existing ? routine : r)));
    } else {
      saveRoutines([...routines, routine]);
    }
    setEditingRoutine(null);
  };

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
        </div>
        {routineGroups.length === 0 ? (
          <div style={{ fontSize: "13px", color: COLORS.chalkDim }}>No exercises logged yet today.</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {routineGroups.map((group) => {
              const totalSets = group.exercises.reduce((s, e) => s + e.sets.length, 0);
              return (
                <div key={group.routineId} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: "14px", fontWeight: 500 }}>{group.routineName}</div>
                    <div style={{ fontSize: "11px", color: COLORS.chalkDim, marginTop: "2px" }}>
                      {group.exercises.length} exercises · {totalSets} sets
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const full = routines.find((r) => r.id === group.routineId);
                      if (full) setEditingRoutine(JSON.parse(JSON.stringify(full)));
                    }}
                    style={{ background: "none", border: "none", color: COLORS.chalkDim, cursor: "pointer", padding: "4px" }}
                    aria-label="Edit routine"
                  >
                    <Pencil size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {editingRoutine && (
        <RoutineEditor
          routine={editingRoutine}
          onSave={handleSaveRoutine}
          onClose={() => setEditingRoutine(null)}
        />
      )}
    </div>
  );
}
