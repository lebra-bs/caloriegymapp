import { useState, useEffect, useCallback } from "react";
import { Flame, Dumbbell, TrendingUp, Home, Settings2, Calendar, LogOut, Play } from "lucide-react";
import { COLORS, styles, DEFAULT_GOALS } from "./lib/theme";
import { todayStr, uid } from "./lib/dates";
import { fetchUserData, saveUserData } from "./lib/db";
import { fetchCustomFoods, addCustomFood as addCustomFoodDb, removeCustomFood as removeCustomFoodDb } from "./lib/customFoods";
import { supabase } from "./lib/supabaseClient";
import AuthScreen from "./components/AuthScreen";
import ActiveWorkout from "./components/ActiveWorkout";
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

function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState("dashboard");
  const [date, setDate] = useState(todayStr());
  const [goals, setGoals] = useState(DEFAULT_GOALS);
  const [foodLog, setFoodLog] = useState({});
  const [workoutLog, setWorkoutLog] = useState({});
  const [bodyweightLog, setBodyweightLog] = useState([]);
  const [showGoals, setShowGoals] = useState(false);
  const [customFoods, setCustomFoods] = useState([]);
  const [routines, setRoutines] = useState([]);
  const [activeRoutine, setActiveRoutine] = useState(null);
  const [workoutSeconds, setWorkoutSeconds] = useState(0);
  const [minimized, setMinimized] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthLoaded(true);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setLoaded(false);
      return;
    }

    (async () => {
      try {
        const userData = await fetchUserData(user.id);
        setGoals(userData.goals || DEFAULT_GOALS);
        setFoodLog(userData["food-log"] || {});
        setWorkoutLog(userData["workout-log"] || {});
        setBodyweightLog(userData["bodyweight-log"] || []);
        setRoutines(userData.routines || []);

        const foods = await fetchCustomFoods(user.id);
        setCustomFoods(foods);
      } catch (err) {
        console.error("Failed to load data:", err);
      }
      setLoaded(true);
    })();
  }, [user]);

  const addFood = useCallback((d, entry) => {
    setFoodLog((prev) => {
      const next = { ...prev, [d]: [...(prev[d] || []), entry] };
      if (user) saveUserData(user.id, "food-log", next);
      return next;
    });
  }, [user]);

  const removeFood = useCallback((d, id) => {
    setFoodLog((prev) => {
      const next = { ...prev, [d]: (prev[d] || []).filter((e) => e.id !== id) };
      if (user) saveUserData(user.id, "food-log", next);
      return next;
    });
  }, [user]);

  const addExercise = useCallback((d, ex) => {
    setWorkoutLog((prev) => {
      const next = { ...prev, [d]: [...(prev[d] || []), ex] };
      if (user) saveUserData(user.id, "workout-log", next);
      return next;
    });
  }, [user]);

  const removeExercise = useCallback((d, exId) => {
    setWorkoutLog((prev) => {
      const next = { ...prev, [d]: (prev[d] || []).filter((e) => e.id !== exId) };
      if (user) saveUserData(user.id, "workout-log", next);
      return next;
    });
  }, [user]);

  const addSet = useCallback((d, exId, st) => {
    setWorkoutLog((prev) => {
      const next = {
        ...prev,
        [d]: (prev[d] || []).map((e) => (e.id === exId ? { ...e, sets: [...e.sets, st] } : e)),
      };
      if (user) saveUserData(user.id, "workout-log", next);
      return next;
    });
  }, [user]);

  const removeSet = useCallback((d, exId, setId) => {
    setWorkoutLog((prev) => {
      const next = {
        ...prev,
        [d]: (prev[d] || []).map((e) => (e.id === exId ? { ...e, sets: e.sets.filter((s) => s.id !== setId) } : e)),
      };
      if (user) saveUserData(user.id, "workout-log", next);
      return next;
    });
  }, [user]);

  const addWeight = useCallback((entry) => {
    setBodyweightLog((prev) => {
      const next = [...prev, entry];
      if (user) saveUserData(user.id, "bodyweight-log", next);
      return next;
    });
  }, [user]);

  const removeWeight = useCallback((idxInReversedView, sortedList) => {
    const target = sortedList.slice().reverse()[idxInReversedView];
    setBodyweightLog((prev) => {
      const idx = prev.findIndex((e) => e.date === target.date && e.weight === target.weight);
      const next = prev.slice();
      if (idx >= 0) next.splice(idx, 1);
      if (user) saveUserData(user.id, "bodyweight-log", next);
      return next;
    });
  }, [user]);

  const saveGoals = async (g) => {
    setGoals(g);
    if (user) await saveUserData(user.id, "goals", g);
    setShowGoals(false);
  };

  const addCustomFood = useCallback(async (food) => {
    if (!user) return;
    try {
      const saved = await addCustomFoodDb(user.id, food);
      setCustomFoods((prev) => [saved, ...prev]);
    } catch (err) {
      console.error("Failed to save custom food:", err);
    }
  }, [user]);

  const removeCustomFood = useCallback(async (id) => {
    if (!user) return;
    try {
      await removeCustomFoodDb(user.id, id);
      setCustomFoods((prev) => prev.filter((f) => f.id !== id));
    } catch (err) {
      console.error("Failed to remove custom food:", err);
    }
  }, [user]);

  const saveRoutines = useCallback((list) => {
    setRoutines(list);
    if (user) saveUserData(user.id, "routines", list);
  }, [user]);

  const handleStartWorkout = useCallback((routine) => {
    setActiveRoutine(routine);
    setWorkoutSeconds(0);
    setMinimized(false);
  }, []);

  const handleFinishWorkout = useCallback((exercises, seconds) => {
    exercises.forEach((ex) => {
      addExercise(todayStr(), {
        id: uid(),
        name: ex.name,
        routineId: activeRoutine.id,
        routineName: activeRoutine.name,
        sets: ex.sets.map((s) => ({ id: uid(), reps: s.reps, weight: s.weight })),
      });
    });

    if (!activeRoutine.id.startsWith("default-")) {
      const updated = routines.map((r) =>
        r.id === activeRoutine.id
          ? {
              ...r,
              exercises: exercises.map((ex) => ({
                name: ex.name,
                setConfig: ex.sets.map((s) => ({ reps: s.reps, weight: s.weight })),
              })),
            }
          : r
      );
      saveRoutines(updated);
    }

    setActiveRoutine(null);
    setWorkoutSeconds(0);
    setMinimized(false);
  }, [activeRoutine, routines, addExercise, saveRoutines]);

  const handleMinimize = useCallback(() => {
    setMinimized(true);
  }, []);

  const handleExpandWorkout = useCallback(() => {
    setTab("workout");
    setMinimized(false);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setFoodLog({});
    setWorkoutLog({});
    setBodyweightLog([]);
    setGoals(DEFAULT_GOALS);
    setCustomFoods([]);
    setRoutines([]);
    setActiveRoutine(null);
    setWorkoutSeconds(0);
    setMinimized(false);
    setLoaded(false);
  };

  if (!authLoaded) {
    return (
      <div style={{ ...styles.page, display: "flex", alignItems: "center", justifyContent: "center", minHeight: "300px" }}>
        <span style={{ color: COLORS.chalkDim, fontSize: "13px" }}>Loading…</span>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  if (!loaded) {
    return (
      <div style={{ ...styles.page, display: "flex", alignItems: "center", justifyContent: "center", minHeight: "300px" }}>
        <span style={{ color: COLORS.chalkDim, fontSize: "13px" }}>Loading log…</span>
      </div>
    );
  }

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

  return (
    <div style={{ ...styles.page, paddingBottom: activeRoutine && minimized ? "130px" : undefined }}>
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
          <button
            onClick={handleLogout}
            style={{ ...styles.btnGhost, padding: "8px 10px", display: "flex", alignItems: "center", gap: "6px", color: COLORS.chalkDim }}
            aria-label="Log out"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>

      {!(activeRoutine && !minimized) && (
        <>
      {tab === "dashboard" && (
        <DashboardTab todayTotals={todayTotals} goals={goals} todayExercises={todayExercises} todaySets={todaySets} routines={routines} saveRoutines={saveRoutines} />
      )}
          {tab === "food" && (
            <FoodTab date={date} setDate={setDate} foodLog={foodLog} addFood={addFood} removeFood={removeFood} goals={goals} customFoods={customFoods} addCustomFood={addCustomFood} removeCustomFood={removeCustomFood} />
          )}
          {tab === "workout" && (
            <WorkoutTab
              routines={routines}
              saveRoutines={saveRoutines}
              onStartWorkout={handleStartWorkout}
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
        </>
      )}

      {/* Active workout - rendered at App level, hidden when minimized */}
      {activeRoutine && (
        <div style={minimized ? { display: "none" } : undefined}>
          <ActiveWorkout
            routine={activeRoutine}
            onFinish={handleFinishWorkout}
            onMinimize={handleMinimize}
            onTick={setWorkoutSeconds}
            minimized={minimized}
          />
        </div>
      )}

      {/* Minimized workout bar */}
      {activeRoutine && minimized && (
        <div
          onClick={handleExpandWorkout}
          style={{
            position: "fixed",
            bottom: "56px",
            left: 0,
            right: 0,
            background: COLORS.surface,
            borderTop: `1px solid ${COLORS.steel}`,
            borderBottom: `1px solid ${COLORS.steel}`,
            padding: "10px 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            cursor: "pointer",
            zIndex: 14,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Play size={14} color={COLORS.olive} />
            <span style={{ fontSize: "14px", fontWeight: 500 }}>{activeRoutine.name}</span>
          </div>
          <span style={{ ...styles.mono, fontSize: "14px", color: COLORS.chalkDim }}>{formatTime(workoutSeconds)}</span>
        </div>
      )}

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
              onClick={() => { if (activeRoutine && !minimized) setMinimized(true); setTab(t.id); }}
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
