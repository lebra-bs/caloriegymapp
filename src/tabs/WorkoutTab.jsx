import { useState } from "react";
import { Trash2, X } from "lucide-react";
import { COLORS, styles } from "../lib/theme";
import { uid } from "../lib/dates";
import DateNav from "../components/DateNav";
import EmptyState from "../components/EmptyState";
import ExerciseCombobox from "../components/ExerciseCombobox";
import TallyMarks from "../components/TallyMarks";

export default function WorkoutTab({ date, setDate, workoutLog, addExercise, addSet, removeSet, removeExercise }) {
  const [exerciseName, setExerciseName] = useState("");
  const [setForm, setSetForm] = useState({});
  const exercises = workoutLog[date] || [];

  const submitExercise = () => {
    if (!exerciseName.trim()) return;
    addExercise(date, { id: uid(), name: exerciseName.trim(), sets: [] });
    setExerciseName("");
  };

  const submitSet = (exId) => {
    const f = setForm[exId] || {};
    if (!f.reps || !f.weight) return;
    addSet(date, exId, { id: uid(), reps: Number(f.reps), weight: Number(f.weight) });
    setSetForm({ ...setForm, [exId]: { reps: "", weight: "" } });
  };

  return (
    <div>
      <DateNav date={date} onChange={setDate} />

      <div style={{ ...styles.card, marginBottom: "16px" }}>
        <span style={styles.label}>Add exercise</span>
        <div style={{ display: "flex", gap: "8px" }}>
          <ExerciseCombobox value={exerciseName} onChange={setExerciseName} placeholder="Search exercises…" />
          <button style={{ ...styles.btnPrimary(COLORS.olive), whiteSpace: "nowrap" }} onClick={submitExercise}>
            Add
          </button>
        </div>
      </div>

      {exercises.length === 0 ? (
        <EmptyState text="No exercises logged for this day yet." />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {exercises.map((ex) => {
            const totalVolume = ex.sets.reduce((s, st) => s + st.reps * st.weight, 0);
            const f = setForm[ex.id] || { reps: "", weight: "" };
            return (
              <div key={ex.id} style={styles.card}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
                  <div>
                    <div style={{ fontSize: "15px", fontWeight: 500 }}>{ex.name}</div>
                    <div style={{ fontSize: "11px", color: COLORS.chalkDim, marginTop: "2px" }}>
                      {ex.sets.length} sets · {Math.round(totalVolume)} kg vol
                    </div>
                  </div>
                  <button
                    onClick={() => removeExercise(date, ex.id)}
                    style={{ background: "none", border: "none", color: COLORS.chalkDim, cursor: "pointer" }}
                    aria-label="Remove exercise"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                {ex.sets.length > 0 && (
                  <div style={{ marginBottom: "10px" }}>
                    <TallyMarks n={ex.sets.length} color={COLORS.olive} />
                  </div>
                )}

                <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "10px" }}>
                  {ex.sets.map((st, i) => (
                    <div
                      key={st.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        ...styles.mono,
                        fontSize: "13px",
                        padding: "4px 0",
                        borderBottom: `1px solid ${COLORS.steel}`,
                      }}
                    >
                      <span style={{ color: COLORS.chalkDim }}>Set {i + 1}</span>
                      <span>
                        {st.reps} reps × {st.weight} kg
                      </span>
                      <button
                        onClick={() => removeSet(date, ex.id, st.id)}
                        style={{ background: "none", border: "none", color: COLORS.chalkDim, cursor: "pointer" }}
                        aria-label="Remove set"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                </div>

                <div style={{ display: "flex", gap: "8px" }}>
                  <input
                    style={styles.input}
                    placeholder="reps"
                    inputMode="numeric"
                    value={f.reps}
                    onChange={(e) => setSetForm({ ...setForm, [ex.id]: { ...f, reps: e.target.value } })}
                  />
                  <input
                    style={styles.input}
                    placeholder="kg"
                    inputMode="numeric"
                    value={f.weight}
                    onChange={(e) => setSetForm({ ...setForm, [ex.id]: { ...f, weight: e.target.value } })}
                  />
                  <button style={{ ...styles.btnGhost, whiteSpace: "nowrap" }} onClick={() => submitSet(ex.id)}>
                    Add set
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
