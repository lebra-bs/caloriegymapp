import { useState, useRef, useCallback } from "react";
import { Search, Loader2 } from "lucide-react";
import { COLORS, styles } from "../lib/theme";
import { searchFoods } from "../lib/foodApi";

export default function FoodSearchCombobox({ onSelect, customFoods }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const [error, setError] = useState(null);
  const blurTimeout = useRef(null);
  const debounceRef = useRef(null);

  const doSearch = useCallback(async (q) => {
    if (!q.trim()) {
      setResults([]);
      setOpen(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const customResults = (customFoods || [])
        .filter((f) => f.name.toLowerCase().includes(q.toLowerCase()))
        .map((f) => ({
          fdcId: f.id,
          name: f.name,
          brand: "My food",
          dataType: "Custom",
          servingSize: "100g",
          per100g: { calories: f.calories, protein: f.protein, carbs: f.carbs, fat: f.fat },
          perServing: null,
        }));

      let apiItems = [];
      let apiError = null;
      try {
        apiItems = await searchFoods(q);
      } catch (err) {
        apiError = err.message;
      }

      const items = [...customResults, ...apiItems];
      setResults(items);
      setOpen(items.length > 0);
      setHighlighted(0);
      setError(apiError);
    } catch (err) {
      setError(err.message);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [customFoods]);

  const handleChange = (val) => {
    setQuery(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(val), 350);
  };

  const pick = (item) => {
    onSelect(item);
    setQuery("");
    setResults([]);
    setOpen(false);
  };

  const handleKeyDown = (e) => {
    if (!open || results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlighted((h) => Math.min(h + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlighted((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      pick(results[highlighted]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div style={{ position: "relative" }}>
      <div style={{ position: "relative" }}>
        <input
          style={{ ...styles.input, paddingLeft: "34px" }}
          placeholder="Search foods (e.g. chicken breast, rice)..."
          value={query}
          onChange={(e) => handleChange(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          onBlur={() => {
            blurTimeout.current = setTimeout(() => setOpen(false), 150);
          }}
          onKeyDown={handleKeyDown}
        />
        <div
          style={{
            position: "absolute",
            left: "10px",
            top: "50%",
            transform: "translateY(-50%)",
            color: COLORS.chalkDim,
            display: "flex",
            alignItems: "center",
          }}
        >
          {loading ? <Loader2 size={15} style={{ animation: "spin 1s linear infinite" }} /> : <Search size={15} />}
        </div>
      </div>

      {error && (
        <div style={{ fontSize: "11px", color: COLORS.red, marginTop: "4px" }}>{error}</div>
      )}

      {open && results.length > 0 && (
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
            maxHeight: "280px",
            overflowY: "auto",
          }}
        >
          {results.map((item, i) => (
            <div
              key={item.fdcId || i}
              onMouseDown={(e) => {
                e.preventDefault();
                clearTimeout(blurTimeout.current);
                pick(item);
              }}
              onMouseEnter={() => setHighlighted(i)}
              style={{
                padding: "10px 12px",
                fontSize: "13px",
                cursor: "pointer",
                background: i === highlighted ? COLORS.steel : "transparent",
                borderBottom: `1px solid ${COLORS.steel}`,
              }}
            >
              <div style={{ fontWeight: 500 }}>{item.name}</div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: "3px" }}>
                <span style={{ color: COLORS.chalkDim, fontSize: "11px" }}>
                  {item.brand || "Unknown brand"}
                </span>
                <span style={{ ...styles.mono, fontSize: "11px", color: COLORS.chalkDim }}>
                  {item.per100g.calories} kcal · Protein {item.per100g.protein}g · Carbs {item.per100g.carbs}g · Fat {item.per100g.fat}g
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
