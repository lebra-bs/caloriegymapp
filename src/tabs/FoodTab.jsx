import { useState } from "react";
import { Plus, Trash2, X, Search, ScanBarcode, Bookmark, BookmarkCheck } from "lucide-react";
import { COLORS, styles } from "../lib/theme";
import { uid } from "../lib/dates";
import DateNav from "../components/DateNav";
import EmptyState from "../components/EmptyState";
import FoodSearchCombobox from "../components/FoodSearchCombobox";
import BarcodeScanner from "../components/BarcodeScanner";

export default function FoodTab({ date, setDate, foodLog, addFood, removeFood, goals, customFoods, addCustomFood, removeCustomFood }) {
  const [form, setForm] = useState({ name: "", calories: "", protein: "", carbs: "", fat: "" });
  const [selectedFood, setSelectedFood] = useState(null);
  const [servings, setServings] = useState("100");
  const [mode, setMode] = useState("search");
  const [saveAsCustom, setSaveAsCustom] = useState(false);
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
    if (saveAsCustom) {
      addCustomFood({
        name: form.name.trim(),
        per100g: {
          calories: Number(form.calories) || 0,
          protein: Number(form.protein) || 0,
          carbs: Number(form.carbs) || 0,
          fat: Number(form.fat) || 0,
        },
      });
      setSaveAsCustom(false);
    }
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

      {customFoods.length > 0 && (
        <div style={{ ...styles.card, marginBottom: "16px" }}>
          <span style={styles.label}>My Foods</span>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px", maxHeight: "160px", overflowY: "auto" }}>
            {customFoods.map((food) => (
              <div
                key={food.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "8px 10px",
                  background: COLORS.bg,
                  borderRadius: "6px",
                  cursor: "pointer",
                }}
                onClick={() => {
                  setSelectedFood({
                    fdcId: food.id,
                    name: food.name,
                    brand: "",
                    dataType: "Custom",
                    servingSize: "100g",
                    per100g: { calories: food.calories, protein: food.protein, carbs: food.carbs, fat: food.fat },
                    perServing: null,
                  });
                  setServings("100");
                }}
              >
                <div>
                  <div style={{ fontSize: "13px", fontWeight: 500 }}>{food.name}</div>
                  <div style={{ ...styles.mono, fontSize: "11px", color: COLORS.chalkDim }}>
                    {food.calories} kcal · Protein {food.protein}g · Carbs {food.carbs}g · Fat {food.fat}g
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeCustomFood(food.id);
                  }}
                  style={{ background: "none", border: "none", color: COLORS.chalkDim, cursor: "pointer", padding: "4px" }}
                  aria-label="Remove custom food"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ ...styles.card, marginBottom: "16px" }}>
        <div style={{ display: "flex", gap: "4px", marginBottom: "12px" }}>
          <button
            onClick={() => setMode("search")}
            style={{
              ...styles.btnGhost,
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              padding: "8px",
              fontSize: "12px",
              background: mode === "search" ? COLORS.surface2 : "transparent",
              borderColor: mode === "search" ? COLORS.rust : COLORS.steel,
              color: mode === "search" ? COLORS.rust : COLORS.chalkDim,
            }}
          >
            <Search size={14} /> Search
          </button>
          <button
            onClick={() => setMode("scan")}
            style={{
              ...styles.btnGhost,
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              padding: "8px",
              fontSize: "12px",
              background: mode === "scan" ? COLORS.surface2 : "transparent",
              borderColor: mode === "scan" ? COLORS.rust : COLORS.steel,
              color: mode === "scan" ? COLORS.rust : COLORS.chalkDim,
            }}
          >
            <ScanBarcode size={14} /> Scan
          </button>
        </div>

        {mode === "search" ? (
          <FoodSearchCombobox onSelect={setSelectedFood} customFoods={customFoods} />
        ) : (
          <BarcodeScanner onSelect={setSelectedFood} />
        )}
      </div>

      {selectedFood && (
        <div style={{ ...styles.card, marginBottom: "16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "10px" }}>
            <div>
              <div style={{ fontSize: "14px", fontWeight: 500 }}>{selectedFood.name}</div>
              <div style={{ fontSize: "12px", color: COLORS.chalkDim }}>{selectedFood.brand}</div>
            </div>
            <button
              onClick={() => setSelectedFood(null)}
              style={{ background: "none", border: "none", color: COLORS.chalkDim, cursor: "pointer", padding: "4px" }}
            >
              <X size={16} />
            </button>
          </div>

          <div style={{ fontSize: "11px", color: COLORS.chalkDim, marginBottom: "8px" }}>
            Per 100g:
            <span style={{ ...styles.mono, marginLeft: "6px" }}>
              {selectedFood.per100g.calories} kcal
              · Protein {selectedFood.per100g.protein}g
              · Carbs {selectedFood.per100g.carbs}g
              · Fat {selectedFood.per100g.fat}g
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
            <span style={{ fontSize: "12px", color: COLORS.chalkDim }}>Amount (g):</span>
            <input
              style={{ ...styles.input, width: "70px", textAlign: "center" }}
              inputMode="decimal"
              value={servings}
              onChange={(e) => setServings(e.target.value)}
            />
          </div>

          <div style={{ ...styles.mono, fontSize: "12px", marginBottom: "10px", color: COLORS.chalk }}>
            {(() => {
              const g = parseFloat(servings) || 100;
              const s = g / 100;
              const base = selectedFood.per100g;
              return (
                `Total: ${Math.round(base.calories * s)} kcal` +
                ` · Protein ${Math.round(base.protein * s * 10) / 10}g` +
                ` · Carbs ${Math.round(base.carbs * s * 10) / 10}g` +
                ` · Fat ${Math.round(base.fat * s * 10) / 10}g`
              );
            })()}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginBottom: "10px",
              padding: "8px 10px",
              background: COLORS.bg,
              borderRadius: "6px",
              cursor: "pointer",
            }}
            onClick={() => setSaveAsCustom(!saveAsCustom)}
          >
            {saveAsCustom ? <BookmarkCheck size={16} color={COLORS.rust} /> : <Bookmark size={16} color={COLORS.chalkDim} />}
            <span style={{ fontSize: "12px", color: saveAsCustom ? COLORS.rust : COLORS.chalkDim }}>
              Save as custom food
            </span>
          </div>

          <button
            style={{ ...styles.btnPrimary(COLORS.rust), width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}
            onClick={() => {
              const g = parseFloat(servings) || 100;
              const s = g / 100;
              const base = selectedFood.per100g;
              addFood(date, {
                id: uid(),
                name: selectedFood.name + (selectedFood.brand ? ` (${selectedFood.brand})` : ""),
                calories: Math.round(base.calories * s),
                protein: Math.round(base.protein * s * 10) / 10,
                carbs: Math.round(base.carbs * s * 10) / 10,
                fat: Math.round(base.fat * s * 10) / 10,
              });
              if (saveAsCustom) {
                addCustomFood({
                  name: selectedFood.name,
                  per100g: selectedFood.per100g,
                });
                setSaveAsCustom(false);
              }
              setSelectedFood(null);
              setServings("100");
            }}
          >
            <Plus size={16} /> Log food
          </button>
        </div>
      )}

      <div style={{ ...styles.card, marginBottom: "16px" }}>
        <span style={styles.label}>Manual entry</span>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <input
            style={styles.input}
            placeholder="e.g. Grilled chicken breast"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "8px" }}>
            <input style={styles.input} placeholder="kcal" inputMode="numeric" value={form.calories} onChange={(e) => setForm({ ...form, calories: e.target.value })} />
            <input style={styles.input} placeholder="Protein (g)" inputMode="numeric" value={form.protein} onChange={(e) => setForm({ ...form, protein: e.target.value })} />
            <input style={styles.input} placeholder="Carbs (g)" inputMode="numeric" value={form.carbs} onChange={(e) => setForm({ ...form, carbs: e.target.value })} />
            <input style={styles.input} placeholder="Fat (g)" inputMode="numeric" value={form.fat} onChange={(e) => setForm({ ...form, fat: e.target.value })} />
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px 10px",
              background: COLORS.bg,
              borderRadius: "6px",
              cursor: "pointer",
            }}
            onClick={() => setSaveAsCustom(!saveAsCustom)}
          >
            {saveAsCustom ? <BookmarkCheck size={16} color={COLORS.rust} /> : <Bookmark size={16} color={COLORS.chalkDim} />}
            <span style={{ fontSize: "12px", color: saveAsCustom ? COLORS.rust : COLORS.chalkDim }}>
              Save as custom food
            </span>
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
                  {e.calories} kcal · Protein {e.protein}g · Carbs {e.carbs}g · Fat {e.fat}g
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
