import { COLORS } from "../lib/theme";

export default function EmptyState({ text }) {
  return (
    <div
      style={{
        textAlign: "center",
        padding: "28px 12px",
        color: COLORS.chalkDim,
        fontSize: "13px",
        border: `1px dashed ${COLORS.steel}`,
        borderRadius: "8px",
      }}
    >
      {text}
    </div>
  );
}
