import { useState, useEffect, useRef, useCallback } from "react";
import { Trash2, X, Plus, Pause, Play, Flag, Trophy, Check, Minus, Circle } from "lucide-react";
import { COLORS, styles } from "../lib/theme";
import { uid } from "../lib/dates";
import ExerciseCombobox from "./ExerciseCombobox";
import TallyMarks from "./TallyMarks";

function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function ActiveWorkout({ routine, onFinish, onMinimize, onTick, minimized }) {
  const [exercises, setExercises] = useState(() =>
    routine.exercises.map((ex) => {
      const sets = Array.isArray(ex.setConfig)
        ? ex.setConfig
        : Array.from({ length: ex.sets || 3 }, () => ({ reps: ex.reps || 10, weight: ex.weight || 0 }));
      return {
        id: uid(),
        name: ex.name,
        sets: sets.map((s) => ({ id: uid(), reps: s.reps, weight: s.weight || 0, done: false })),
      };
    })
  );

  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(true);
  const [editingTime, setEditingTime] = useState(false);
  const [timeInput, setTimeInput] = useState("");
  const intervalRef = useRef(null);
  const [pendingExercise, setPendingExercise] = useState("");
  const [finished, setFinished] = useState(false);
  const [savedId, setSavedId] = useState(null);
  const savedTimerRef = useRef(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSeconds((s) => {
          const next = s + 1;
          if (onTick) onTick(next);
          return next;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, onTick]);

  const addExerciseToWorkout = () => {
    if (!pendingExercise.trim()) return;
    if (exercises.some((e) => e.name.toLowerCase() === pendingExercise.trim().toLowerCase())) return;
    setExercises((prev) => [
      ...prev,
      { id: uid(), name: pendingExercise.trim(), sets: [{ id: uid(), reps: 10, weight: 0, done: false }] },
    ]);
    setPendingExercise("");
  };

  const removeExercise = (exId) => {
    setExercises((prev) => prev.filter((e) => e.id !== exId));
  };

  const addSet = (exId) => {
    setExercises((prev) =>
      prev.map((e) => {
        if (e.id !== exId) return e;
        const lastSet = e.sets[e.sets.length - 1];
        return {
          ...e,
          sets: [...e.sets, { id: uid(), reps: lastSet?.reps || 10, weight: lastSet?.weight || 0, done: false }],
        };
      })
    );
  };

  const removeSet = (exId, setId) => {
    setExercises((prev) =>
      prev.map((e) => (e.id === exId ? { ...e, sets: e.sets.filter((s) => s.id !== setId) } : e))
    );
  };

  const saveExercise = useCallback((exId) => {
    setSavedId(exId);
    clearTimeout(savedTimerRef.current);
    savedTimerRef.current = setTimeout(() => setSavedId(null), 1200);
  }, []);

  const toggleSetDone = (exId, setId) => {
    setExercises((prev) =>
      prev.map((e) => {
        if (e.id !== exId) return e;
        return { ...e, sets: e.sets.map((s) => (s.id === setId ? { ...s, done: !s.done } : s)) };
      })
    );
  };

  const updateSet = (exId, setId, field, value) => {
    setExercises((prev) =>
      prev.map((e) => {
        if (e.id !== exId) return e;
        return {
          ...e,
          sets: e.sets.map((s) => (s.id === setId ? { ...s, [field]: value } : s)),
        };
      })
    );
  };

  const handleTimeEdit = () => {
    if (!editingTime) {
      setTimeInput(formatTime(seconds));
      setEditingTime(true);
      return;
    }
    const parts = timeInput.split(":").map(Number);
    if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
      setSeconds(parts[0] * 60 + parts[1]);
    }
    setEditingTime(false);
  };

  const handleFinish = () => {
    clearInterval(intervalRef.current);
    setRunning(false);
    setFinished(true);
  };

  const handleDone = () => {
    onFinish(exercises, seconds);
  };

  if (finished) {
    return (
      <div
        style={{
          position: "fixed",
          inset: 0,
          background: COLORS.bg,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 25,
          padding: "20px",
        }}
      >
        <Trophy size={56} color={COLORS.brass} style={{ marginBottom: "20px" }} />
        <div style={{ ...styles.display, fontSize: "28px", letterSpacing: "0.04em", marginBottom: "8px" }}>
          WORKOUT COMPLETE
        </div>
        <div style={{ ...styles.mono, fontSize: "18px", color: COLORS.chalk, marginBottom: "8px" }}>
          {formatTime(seconds)}
        </div>
        <div style={{ fontSize: "14px", color: COLORS.chalkDim, marginBottom: "32px", textAlign: "center" }}>
          {exercises.length} exercises · {exercises.reduce((s, e) => s + e.sets.length, 0)} sets
        </div>
        <button
          onClick={handleDone}
          style={{
            ...styles.btnPrimary(COLORS.rust),
            padding: "14px 40px",
            fontSize: "15px",
          }}
        >
          Done
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Floating timer */}
      <div
        onClick={handleTimeEdit}
        style={{
          position: "fixed",
          top: "12px",
          right: "12px",
          background: COLORS.surface,
          border: `1px solid ${COLORS.steel}`,
          borderRadius: "20px",
          padding: "8px 14px",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          zIndex: 15,
          cursor: "pointer",
        }}
      >
        {editingTime ? (
          <input
            autoFocus
            style={{
              ...styles.mono,
              background: "none",
              border: "none",
              color: COLORS.chalk,
              fontSize: "14px",
              width: "50px",
              textAlign: "center",
              outline: "none",
            }}
            value={timeInput}
            onChange={(e) => setTimeInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleTimeEdit();
              if (e.key === "Escape") setEditingTime(false);
            }}
            onBlur={handleTimeEdit}
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <span style={{ ...styles.mono, fontSize: "14px", color: COLORS.chalk }}>{formatTime(seconds)}</span>
        )}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setRunning(!running);
          }}
          style={{ background: "none", border: "none", cursor: "pointer", color: running ? COLORS.olive : COLORS.chalkDim, padding: 0 }}
        >
          {running ? <Pause size={14} /> : <Play size={14} />}
        </button>
        {onMinimize && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onMinimize();
            }}
            style={{ background: "none", border: "none", cursor: "pointer", color: COLORS.chalkDim, padding: 0 }}
            aria-label="Minimize workout"
          >
            <Minus size={14} />
          </button>
        )}
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleFinish();
          }}
          style={{ background: "none", border: "none", cursor: "pointer", color: COLORS.rust, padding: 0 }}
          aria-label="Finish workout"
        >
          <Flag size={14} />
        </button>
      </div>

      {/* Routine name */}
      <div style={{ fontSize: "18px", fontWeight: 600, marginBottom: "16px", paddingRight: "90px" }}>
        {routine.name}
      </div>

      {/* Exercise cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "16px" }}>
        {exercises.map((ex) => {
          const totalVolume = ex.sets.reduce((s, st) => s + st.reps * st.weight, 0);
          return (
            <div key={ex.id} style={styles.card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
                <div>
                  <div style={{ fontSize: "15px", fontWeight: 500 }}>{ex.name}</div>
                  <div style={{ fontSize: "11px", color: COLORS.chalkDim, marginTop: "2px" }}>
                    {ex.sets.length} sets · {Math.round(totalVolume)} kg vol
                  </div>
                </div>
                <button
                  onClick={() => removeExercise(ex.id)}
                  style={{ background: "none", border: "none", color: COLORS.chalkDim, cursor: "pointer" }}
                  aria-label="Remove exercise"
                >
                  <Trash2 size={15} />
                </button>
              </div>

              {ex.sets.length > 0 && (
                <div style={{ marginBottom: "8px" }}>
                  <TallyMarks n={ex.sets.length} color={COLORS.olive} />
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "8px" }}>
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
                      <button
                        onClick={() => toggleSetDone(ex.id, st.id)}
                        style={{ background: "none", border: "none", cursor: "pointer", color: st.done ? COLORS.olive : COLORS.chalkDim, padding: "4px 2px" }}
                        aria-label={st.done ? "Mark set incomplete" : "Mark set complete"}
                      >
                        {st.done ? <Check size={14} /> : <Circle size={14} />}
                      </button>
                      <span style={{ color: st.done ? COLORS.steelLight : COLORS.chalkDim, minWidth: "40px", textDecoration: st.done ? "line-through" : "none" }}>Set {i + 1}</span>
                    <div style={{ display: "flex", alignItems: "center", gap: "4px", flex: 1, justifyContent: "center" }}>
                      <input
                        style={{ ...styles.input, width: "50px", textAlign: "center", padding: "5px" }}
                        inputMode="numeric"
                        value={st.reps}
                        onChange={(e) => updateSet(ex.id, st.id, "reps", Number(e.target.value) || 0)}
                      />
                      <span style={{ fontSize: "11px", color: COLORS.chalkDim }}>×</span>
                      <input
                        style={{ ...styles.input, width: "50px", textAlign: "center", padding: "5px" }}
                        inputMode="numeric"
                        value={st.weight || ""}
                        placeholder="0"
                        onChange={(e) => updateSet(ex.id, st.id, "weight", Number(e.target.value) || 0)}
                      />
                      <span style={{ fontSize: "11px", color: COLORS.chalkDim }}>kg</span>
                    </div>
                    <button
                      onClick={() => removeSet(ex.id, st.id)}
                      style={{ background: "none", border: "none", color: COLORS.chalkDim, cursor: "pointer", padding: "4px" }}
                      aria-label="Remove set"
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", gap: "6px", marginTop: "4px" }}>
                <button
                  onClick={() => addSet(ex.id)}
                  style={{
                    ...styles.btnGhost,
                    padding: "6px 10px",
                    fontSize: "12px",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                    flex: 1,
                    justifyContent: "center",
                  }}
                >
                  <Plus size={12} /> Add set
                </button>
                <button
                  onClick={() => saveExercise(ex.id)}
                  style={{
                    ...styles.btnPrimary(savedId === ex.id ? COLORS.brass : COLORS.olive),
                    padding: "6px 12px",
                    fontSize: "12px",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  <Check size={12} /> {savedId === ex.id ? "Saved!" : "Save"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add exercise within workout */}
      <div style={{ ...styles.card, marginBottom: "16px" }}>
        <span style={styles.label}>Add exercise</span>
        <div style={{ display: "flex", gap: "8px" }}>
          <ExerciseCombobox value={pendingExercise} onChange={setPendingExercise} placeholder="Search exercises…" />
          <button style={{ ...styles.btnPrimary(COLORS.olive), whiteSpace: "nowrap" }} onClick={addExerciseToWorkout}>
            Add
          </button>
        </div>
      </div>

    </div>
  );
}
