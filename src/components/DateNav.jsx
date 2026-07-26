import { ChevronLeft, ChevronRight } from "lucide-react";
import { styles } from "../lib/theme";
import { addDays, formatDateLabel, todayStr } from "../lib/dates";

export default function DateNav({ date, onChange }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
      <button onClick={() => onChange(addDays(date, -1))} style={{ ...styles.btnGhost, padding: "8px 10px" }} aria-label="Previous day">
        <ChevronLeft size={16} />
      </button>
      <div style={{ ...styles.display, fontSize: "20px" }}>{formatDateLabel(date)}</div>
      <button
        onClick={() => onChange(addDays(date, 1))}
        style={{ ...styles.btnGhost, padding: "8px 10px", opacity: date >= todayStr() ? 0.35 : 1 }}
        disabled={date >= todayStr()}
        aria-label="Next day"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}
