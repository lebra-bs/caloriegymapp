import { useState } from "react";
import { Trash2, Play, Pencil, Plus } from "lucide-react";
import { COLORS, styles } from "../lib/theme";
import { DEFAULT_ROUTINE } from "../lib/defaultRoutines";
import RoutineEditor from "../components/RoutineEditor";

export default function WorkoutTab({ routines, saveRoutines, onStartWorkout }) {
  const [showRoutineEditor, setShowRoutineEditor] = useState(false);
  const [editingRoutine, setEditingRoutine] = useState(null);

  const allRoutines = [DEFAULT_ROUTINE, ...routines];

  const handleSaveRoutine = (routine) => {
    const existing = routines.findIndex((r) => r.id === routine.id);
    if (existing >= 0) {
      const next = routines.map((r, i) => (i === existing ? routine : r));
      saveRoutines(next);
    } else {
      saveRoutines([...routines, routine]);
    }
    setShowRoutineEditor(false);
    setEditingRoutine(null);
  };

  const deleteRoutine = (id) => {
    saveRoutines(routines.filter((r) => r.id !== id));
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <span style={{ ...styles.display, fontSize: "18px", letterSpacing: "0.04em" }}>MY ROUTINES</span>
        <button
          onClick={() => {
            setEditingRoutine(null);
            setShowRoutineEditor(true);
          }}
          style={{
            ...styles.btnGhost,
            padding: "6px 12px",
            fontSize: "12px",
            display: "flex",
            alignItems: "center",
            gap: "4px",
          }}
        >
          <Plus size={12} /> New
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {allRoutines.map((routine) => {
          const isDefault = routine.id === "default-full-body";
          return (
            <div key={routine.id} style={styles.card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                <div>
                  <div style={{ fontSize: "15px", fontWeight: 500 }}>{routine.name}</div>
                  {isDefault && (
                    <div style={{ fontSize: "11px", color: COLORS.chalkDim, marginTop: "2px" }}>Template</div>
                  )}
                </div>
                <div style={{ display: "flex", gap: "4px" }}>
                  <button
                    onClick={() => onStartWorkout(JSON.parse(JSON.stringify(routine)))}
                    style={{
                      ...styles.btnPrimary(COLORS.olive),
                      padding: "6px 12px",
                      fontSize: "12px",
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                  >
                    <Play size={12} /> Start
                  </button>
                  {!isDefault && (
                    <>
                      <button
                        onClick={() => {
                          setEditingRoutine(routine);
                          setShowRoutineEditor(true);
                        }}
                        style={{ background: "none", border: "none", color: COLORS.chalkDim, cursor: "pointer", padding: "4px" }}
                        aria-label="Edit routine"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => deleteRoutine(routine.id)}
                        style={{ background: "none", border: "none", color: COLORS.chalkDim, cursor: "pointer", padding: "4px" }}
                        aria-label="Delete routine"
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                {routine.exercises.map((ex, i) => {
                  const sets = Array.isArray(ex.setConfig)
                    ? ex.setConfig
                    : Array.from({ length: ex.sets || 3 }, () => ({ reps: ex.reps || 10, weight: ex.weight || 0 }));
                  return (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "12px",
                        color: COLORS.chalkDim,
                      }}
                    >
                      <span>{ex.name}</span>
                      <span style={styles.mono}>{sets.length}×{sets[0]?.reps || 10}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {showRoutineEditor && (
        <RoutineEditor
          routine={editingRoutine}
          onSave={handleSaveRoutine}
          onClose={() => {
            setShowRoutineEditor(false);
            setEditingRoutine(null);
          }}
        />
      )}
    </div>
  );
}
