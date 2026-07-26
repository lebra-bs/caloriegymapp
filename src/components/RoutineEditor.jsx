import { useState } from "react";
import { X, Plus, Trash2 } from "lucide-react";
import { COLORS, styles } from "../lib/theme";
import { uid } from "../lib/dates";
import ExerciseCombobox from "./ExerciseCombobox";

function migrateExercise(ex) {
  if (Array.isArray(ex.setConfig)) return ex;
  const n = ex.sets || 3;
  const reps = ex.reps || 10;
  const weight = ex.weight || 0;
  return { name: ex.name, setConfig: Array.from({ length: n }, () => ({ reps, weight })) };
}

export default function RoutineEditor({ routine, onSave, onClose }) {
  const [name, setName] = useState(routine?.name || "");
  const [exercises, setExercises] = useState(
    (routine?.exercises || []).map(migrateExercise)
  );
  const [pendingExercise, setPendingExercise] = useState("");

  const addExercise = () => {
    if (!pendingExercise.trim()) return;
    if (exercises.some((e) => e.name.toLowerCase() === pendingExercise.trim().toLowerCase())) return;
    setExercises([...exercises, { name: pendingExercise.trim(), setConfig: [{ reps: 10, weight: 0 }, { reps: 10, weight: 0 }] }]);
    setPendingExercise("");
  };

  const removeExercise = (idx) => {
    setExercises(exercises.filter((_, i) => i !== idx));
  };

  const addSet = (idx) => {
    setExercises(exercises.map((e, i) => {
      if (i !== idx) return e;
      const last = e.setConfig[e.setConfig.length - 1];
      return { ...e, setConfig: [...e.setConfig, { reps: last?.reps || 10, weight: last?.weight || 0 }] };
    }));
  };

  const removeSet = (exIdx, setIdx) => {
    setExercises(exercises.map((e, i) => {
      if (i !== exIdx) return e;
      return { ...e, setConfig: e.setConfig.filter((_, j) => j !== setIdx) };
    }));
  };

  const updateSet = (exIdx, setIdx, field, value) => {
    setExercises(exercises.map((e, i) => {
      if (i !== exIdx) return e;
      return {
        ...e,
        setConfig: e.setConfig.map((s, j) => (j === setIdx ? { ...s, [field]: value } : s)),
      };
    }));
  };

  const handleSave = () => {
    if (!name.trim() || exercises.length === 0) return;
    onSave({
      id: routine?.id || uid(),
      name: name.trim(),
      exercises,
    });
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.7)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 20,
        padding: "20px",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          ...styles.card,
          width: "100%",
          maxWidth: "420px",
          maxHeight: "80vh",
          overflowY: "auto",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <span style={styles.label}>{routine ? "Edit routine" : "New routine"}</span>
          <button
            onClick={onClose}
            style={{ background: "none", border: "none", color: COLORS.chalkDim, cursor: "pointer", padding: "4px" }}
          >
            <X size={16} />
          </button>
        </div>

        <input
          style={{ ...styles.input, marginBottom: "12px" }}
          placeholder="Routine name (e.g. Push Day)"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <div style={{ marginBottom: "12px" }}>
          <span style={styles.label}>Exercises</span>
          {exercises.length === 0 && (
            <div style={{ fontSize: "12px", color: COLORS.chalkDim, marginBottom: "8px" }}>No exercises added yet.</div>
          )}
          {exercises.map((ex, i) => (
            <div
              key={i}
              style={{
                padding: "8px 0",
                borderBottom: `1px solid ${COLORS.steel}`,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                <div style={{ fontSize: "13px", fontWeight: 500 }}>{ex.name}</div>
                <button
                  onClick={() => removeExercise(i)}
                  style={{ background: "none", border: "none", color: COLORS.chalkDim, cursor: "pointer", padding: "4px" }}
                >
                  <Trash2 size={13} />
                </button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                {ex.setConfig.map((set, j) => (
                  <div key={j} style={{ display: "flex", alignItems: "center", gap: "6px", paddingLeft: "4px" }}>
                    <span style={{ fontSize: "11px", color: COLORS.chalkDim, minWidth: "36px" }}>Set {j + 1}</span>
                    <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                      <span style={{ fontSize: "11px", color: COLORS.chalkDim }}>Reps</span>
                      <input
                        style={{ ...styles.input, width: "44px", textAlign: "center", padding: "6px" }}
                        inputMode="numeric"
                        value={set.reps}
                        onChange={(e) => updateSet(i, j, "reps", Number(e.target.value) || 0)}
                      />
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                      <span style={{ fontSize: "11px", color: COLORS.chalkDim }}>kg</span>
                      <input
                        style={{ ...styles.input, width: "50px", textAlign: "center", padding: "6px" }}
                        inputMode="numeric"
                        value={set.weight || ""}
                        placeholder="0"
                        onChange={(e) => updateSet(i, j, "weight", Number(e.target.value) || 0)}
                      />
                    </div>
                    <button
                      onClick={() => removeSet(i, j)}
                      style={{ background: "none", border: "none", color: COLORS.chalkDim, cursor: "pointer", padding: "4px" }}
                      aria-label="Remove set"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
              <button
                onClick={() => addSet(i)}
                style={{
                  ...styles.btnGhost,
                  padding: "4px 8px",
                  fontSize: "11px",
                  display: "flex",
                  alignItems: "center",
                  gap: "3px",
                  marginTop: "4px",
                }}
              >
                <Plus size={10} /> Add set
              </button>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
          <ExerciseCombobox value={pendingExercise} onChange={setPendingExercise} placeholder="Add exercise…" />
          <button
            style={{ ...styles.btnPrimary(COLORS.olive), whiteSpace: "nowrap" }}
            onClick={addExercise}
          >
            <Plus size={14} />
          </button>
        </div>

        <div style={{ display: "flex", gap: "8px" }}>
          <button
            style={{ ...styles.btnPrimary(COLORS.rust), flex: 1 }}
            onClick={handleSave}
            disabled={!name.trim() || exercises.length === 0}
          >
            {routine ? "Save changes" : "Create routine"}
          </button>
          <button style={styles.btnGhost} onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
