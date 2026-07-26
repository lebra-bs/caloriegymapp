import { useState, useRef } from "react";
import { COLORS, styles } from "../lib/theme";
import { EXERCISES } from "../lib/exercises";

function getMatches(query) {
  if (!query.trim()) return [];
  const q = query.toLowerCase();
  const starts = [];
  const contains = [];
  for (const ex of EXERCISES) {
    const lower = ex.name.toLowerCase();
    if (lower.startsWith(q)) starts.push(ex);
    else if (lower.includes(q)) contains.push(ex);
  }
  return [...starts, ...contains].slice(0, 8);
}

export default function ExerciseCombobox({ value, onChange, placeholder }) {
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const blurTimeout = useRef(null);

  const matches = getMatches(value);

  const pick = (name) => {
    onChange(name);
    setOpen(false);
  };

  const handleKeyDown = (e) => {
    if (!open || matches.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlighted((h) => Math.min(h + 1, matches.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlighted((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      pick(matches[highlighted].name);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div style={{ position: "relative", flex: 1 }}>
      <input
        style={styles.input}
        placeholder={placeholder}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setHighlighted(0);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          blurTimeout.current = setTimeout(() => setOpen(false), 120);
        }}
        onKeyDown={handleKeyDown}
      />

      {open && matches.length > 0 && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 4px)",
            left: 0,
            right: 0,
            background: COLORS.surface2,
            border: `1px solid ${COLORS.steel}`,
            borderRadius: "6px",
            overflow: "hidden",
            zIndex: 10,
          }}
        >
          {matches.map((ex, i) => (
            <div
              key={ex.name}
              onMouseDown={(e) => {
                e.preventDefault();
                clearTimeout(blurTimeout.current);
                pick(ex.name);
              }}
              onMouseEnter={() => setHighlighted(i)}
              style={{
                padding: "9px 12px",
                fontSize: "13px",
                cursor: "pointer",
                background: i === highlighted ? COLORS.steel : "transparent",
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span>{ex.name}</span>
              <span style={{ color: COLORS.chalkDim, fontSize: "11px" }}>{ex.category}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}