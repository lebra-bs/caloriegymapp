import { useState } from "react";
import { X } from "lucide-react";
import { COLORS, styles } from "../lib/theme";

export default function GoalsModal({ goals, onSave, onClose }) {
  const [form, setForm] = useState(goals);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 50,
        padding: "20px",
      }}
    >
      <div style={{ ...styles.card, width: "100%", maxWidth: "340px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
          <span style={{ ...styles.display, fontSize: "20px" }}>Daily goals</span>
          <button onClick={onClose} style={{ background: "none", border: "none", color: COLORS.chalkDim, cursor: "pointer" }} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {["calories", "protein", "carbs", "fat"].map((k) => (
            <div key={k}>
              <label style={styles.label}>{k === "calories" ? "Calories (kcal)" : `${k[0].toUpperCase()}${k.slice(1)} (g)`}</label>
              <input
                style={styles.input}
                inputMode="numeric"
                value={form[k]}
                onChange={(e) => setForm({ ...form, [k]: Number(e.target.value) || 0 })}
              />
            </div>
          ))}
          <button style={{ ...styles.btnPrimary(COLORS.chalk), marginTop: "6px" }} onClick={() => onSave(form)}>
            Save goals
          </button>
        </div>
      </div>
    </div>
  );
}
