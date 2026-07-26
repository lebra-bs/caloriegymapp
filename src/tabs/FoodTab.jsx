import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { COLORS, styles } from "../lib/theme";
import { uid } from "../lib/dates";
import DateNav from "../components/DateNav";
import EmptyState from "../components/EmptyState";

export default function FoodTab({ date, setDate, foodLog, addFood, removeFood, goals }) {
  const [form, setForm] = useState({ name: "", calories: "", protein: "", carbs: "", fat: "" });
  const entries = foodLog[date] || [];
  const totals = entries.reduce(
    (acc, e) => ({
      calories: acc.calories + e.calories,
      protein: acc.protein + e.protein,
      carbs: acc.carbs + e.carbs,
      fat: acc.fat + e.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const submit = () => {
    if (!form.name.trim() || !form.calories) return;
    addFood(date, {
      id: uid(),
      name: form.name.trim(),
      calories: Number(form.calories) || 0,
      protein: Number(form.protein) || 0,
      carbs: Number(form.carbs) || 0,
      fat: Number(form.fat) || 0,
    });
    setForm({ name: "", calories: "", protein: "", carbs: "", fat: "" });
  };

  return (
    <div>
      <DateNav date={date} onChange={setDate} />

      <div style={{ ...styles.card, marginBottom: "16px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "10px" }}>
          <span style={styles.label}>Totals</span>
          <span style={{ ...styles.mono, fontSize: "13px", color: totals.calories > goals.calories ? COLORS.red : COLORS.chalk }}>
            {Math.round(totals.calories)} / {goals.calories} kcal
          </span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px" }}>
          <div style={{ fontSize: "12px" }}>
            <div style={{ color: COLORS.chalkDim }}>Protein</div>
            <div style={styles.mono}>{Math.round(totals.protein)}g</div>
          </div>
          <div style={{ fontSize: "12px" }}>
            <div style={{ color: COLORS.chalkDim }}>Carbs</div>
            <div style={styles.mono}>{Math.round(totals.carbs)}g</div>
          </div>
          <div style={{ fontSize: "12px" }}>
            <div style={{ color: COLORS.chalkDim }}>Fat</div>
            <div style={styles.mono}>{Math.round(totals.fat)}g</div>
          </div>
        </div>
      </div>

      <div style={{ ...styles.card, marginBottom: "16px" }}>
        <span style={styles.label}>Log food</span>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <input
            style={styles.input}
            placeholder="e.g. Grilled chicken breast"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "8px" }}>
            <input style={styles.input} placeholder="kcal" inputMode="numeric" value={form.calories} onChange={(e) => setForm({ ...form, calories: e.target.value })} />
            <input style={styles.input} placeholder="P g" inputMode="numeric" value={form.protein} onChange={(e) => setForm({ ...form, protein: e.target.value })} />
            <input style={styles.input} placeholder="C g" inputMode="numeric" value={form.carbs} onChange={(e) => setForm({ ...form, carbs: e.target.value })} />
            <input style={styles.input} placeholder="F g" inputMode="numeric" value={form.fat} onChange={(e) => setForm({ ...form, fat: e.target.value })} />
          </div>
          <button style={{ ...styles.btnPrimary(COLORS.rust), display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }} onClick={submit}>
            <Plus size={16} /> Add entry
          </button>
        </div>
      </div>

      {entries.length === 0 ? (
        <EmptyState text="No food logged for this day yet." />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {entries.map((e) => (
            <div key={e.id} style={{ ...styles.card, padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: "14px", fontWeight: 500 }}>{e.name}</div>
                <div style={{ ...styles.mono, fontSize: "12px", color: COLORS.chalkDim, marginTop: "2px" }}>
                  {e.calories} kcal · P{e.protein} C{e.carbs} F{e.fat}
                </div>
              </div>
              <button
                onClick={() => removeFood(date, e.id)}
                style={{ background: "none", border: "none", color: COLORS.chalkDim, cursor: "pointer", padding: "6px" }}
                aria-label="Remove entry"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
