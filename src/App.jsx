import { useState, useEffect, useCallback } from "react";
import { Flame, Dumbbell, TrendingUp, Home, Settings2, Calendar } from "lucide-react";
import { COLORS, styles, DEFAULT_GOALS } from "./lib/theme";
import { todayStr } from "./lib/dates";
import { safeGet, safeSet } from "./lib/storage";
import { fetchCustomFoods, addCustomFood as addCustomFoodDb, removeCustomFood as removeCustomFoodDb } from "./lib/customFoods";
import DashboardTab from "./tabs/DashboardTab";
import CalendarTab from "./tabs/CalendarTab";
import FoodTab from "./tabs/FoodTab";
import WorkoutTab from "./tabs/WorkoutTab";
import ProgressTab from "./tabs/ProgressTab";
import GoalsModal from "./components/GoalsModal";

const TABS = [
  { id: "dashboard", label: "Today", icon: Home },
  { id: "food", label: "Food", icon: Flame },
  { id: "workout", label: "Lift", icon: Dumbbell },
  { id: "progress", label: "Progress", icon: TrendingUp },
];

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState("dashboard");
  const [date, setDate] = useState(todayStr());
  const [goals, setGoals] = useState(DEFAULT_GOALS);
  const [foodLog, setFoodLog] = useState({});
  const [workoutLog, setWorkoutLog] = useState({});
  const [bodyweightLog, setBodyweightLog] = useState([]);
  const [showGoals, setShowGoals] = useState(false);
  const [customFoods, setCustomFoods] = useState([]);

  useEffect(() => {
    (async () => {
      const [g, f, wo, bw] = await Promise.all([
        safeGet("goals", DEFAULT_GOALS),
        safeGet("food-log", {}),
        safeGet("workout-log", {}),
        safeGet("bodyweight-log", []),
      ]);
      setGoals(g);
      setFoodLog(f);
      setWorkoutLog(wo);
      setBodyweightLog(bw);

      try {
        const foods = await fetchCustomFoods();
        setCustomFoods(foods);
      } catch (err) {
        console.error("Failed to load custom foods:", err);
      }

      setLoaded(true);
    })();
  }, []);

  const addFood = useCallback((d, entry) => {
    setFoodLog((prev) => {
      const next = { ...prev, [d]: [...(prev[d] || []), entry] };
      safeSet("food-log", next);
      return next;
    });
  }, []);

  const removeFood = useCallback((d, id) => {
    setFoodLog((prev) => {
      const next = { ...prev, [d]: (prev[d] || []).filter((e) => e.id !== id) };
      safeSet("food-log", next);
      return next;
    });
  }, []);

  const addExercise = useCallback((d, ex) => {
    setWorkoutLog((prev) => {
      const next = { ...prev, [d]: [...(prev[d] || []), ex] };
      safeSet("workout-log", next);
      return next;
    });
  }, []);

  const removeExercise = useCallback((d, exId) => {
    setWorkoutLog((prev) => {
      const next = { ...prev, [d]: (prev[d] || []).filter((e) => e.id !== exId) };
      safeSet("workout-log", next);
      return next;
    });
  }, []);

  const addSet = useCallback((d, exId, st) => {
    setWorkoutLog((prev) => {
      const next = {
        ...prev,
        [d]: (prev[d] || []).map((e) => (e.id === exId ? { ...e, sets: [...e.sets, st] } : e)),
      };
      safeSet("workout-log", next);
      return next;
    });
  }, []);

  const removeSet = useCallback((d, exId, setId) => {
    setWorkoutLog((prev) => {
      const next = {
        ...prev,
        [d]: (prev[d] || []).map((e) => (e.id === exId ? { ...e, sets: e.sets.filter((s) => s.id !== setId) } : e)),
      };
      safeSet("workout-log", next);
      return next;
    });
  }, []);

  const addWeight = useCallback((entry) => {
    setBodyweightLog((prev) => {
      const next = [...prev, entry];
      safeSet("bodyweight-log", next);
      return next;
    });
  }, []);

  const removeWeight = useCallback((idxInReversedView, sortedList) => {
    const target = sortedList.slice().reverse()[idxInReversedView];
    setBodyweightLog((prev) => {
      const idx = prev.findIndex((e) => e.date === target.date && e.weight === target.weight);
      const next = prev.slice();
      if (idx >= 0) next.splice(idx, 1);
      safeSet("bodyweight-log", next);
      return next;
    });
  }, []);

  const saveGoals = async (g) => {
    setGoals(g);
    await safeSet("goals", g);
    setShowGoals(false);
  };

  const addCustomFood = useCallback(async (food) => {
    try {
      const saved = await addCustomFoodDb(food);
      setCustomFoods((prev) => [saved, ...prev]);
    } catch (err) {
      console.error("Failed to save custom food:", err);
    }
  }, []);

  const removeCustomFood = useCallback(async (id) => {
    try {
      await removeCustomFoodDb(id);
      setCustomFoods((prev) => prev.filter((f) => f.id !== id));
    } catch (err) {
      console.error("Failed to remove custom food:", err);
    }
  }, []);

  const todayEntries = foodLog[todayStr()] || [];
  const todayTotals = todayEntries.reduce(
    (acc, e) => ({
      calories: acc.calories + e.calories,
      protein: acc.protein + e.protein,
      carbs: acc.carbs + e.carbs,
      fat: acc.fat + e.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
  const todayExercises = workoutLog[todayStr()] || [];
  const todaySets = todayExercises.reduce((s, e) => s + e.sets.length, 0);

  if (!loaded) {
    return (
      <div style={{ ...styles.page, display: "flex", alignItems: "center", justifyContent: "center", minHeight: "300px" }}>
        <span style={{ color: COLORS.chalkDim, fontSize: "13px" }}>Loading log…</span>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <div style={{ ...styles.display, fontSize: "28px", letterSpacing: "0.06em" }}>IRON LOG</div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button
            onClick={() => setTab("calendar")}
            style={{
              ...styles.btnGhost,
              padding: "8px 10px",
              color: tab === "calendar" ? COLORS.rust : COLORS.chalk,
            }}
            aria-label="Calendar"
          >
            <Calendar size={16} />
          </button>
          <button
            onClick={() => setShowGoals(true)}
            style={{ ...styles.btnGhost, padding: "8px 10px", display: "flex", alignItems: "center", gap: "6px" }}
          >
            <Settings2 size={14} /> Goals
          </button>
        </div>
      </div>

      {tab === "dashboard" && (
        <DashboardTab todayTotals={todayTotals} goals={goals} todayExercises={todayExercises} todaySets={todaySets} />
      )}
      {tab === "food" && (
        <FoodTab date={date} setDate={setDate} foodLog={foodLog} addFood={addFood} removeFood={removeFood} goals={goals} customFoods={customFoods} addCustomFood={addCustomFood} removeCustomFood={removeCustomFood} />
      )}
      {tab === "workout" && (
        <WorkoutTab
          date={date}
          setDate={setDate}
          workoutLog={workoutLog}
          addExercise={addExercise}
          addSet={addSet}
          removeSet={removeSet}
          removeExercise={removeExercise}
        />
      )}
      {tab === "calendar" && (
      <CalendarTab
        workoutLog={workoutLog}
        foodLog={foodLog}
        onSelectDate={(d) => {
          setDate(d);
          setTab("workout");
        }}
      />
      )}

      {tab === "progress" && <ProgressTab bodyweightLog={bodyweightLog} addWeight={addWeight} removeWeight={removeWeight} />}

      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          background: COLORS.surface,
          borderTop: `1px solid ${COLORS.steel}`,
          display: "flex",
          padding: "8px 12px calc(8px + env(safe-area-inset-bottom, 0px))",
          justifyContent: "space-around",
        }}
      >
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "4px",
                color: active ? COLORS.rust : COLORS.chalkDim,
                padding: "6px 14px",
              }}
            >
              <Icon size={20} />
              <span style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.06em" }}>{t.label}</span>
            </button>
          );
        })}
      </div>

      {showGoals && <GoalsModal goals={goals} onSave={saveGoals} onClose={() => setShowGoals(false)} />}
    </div>
  );
}
