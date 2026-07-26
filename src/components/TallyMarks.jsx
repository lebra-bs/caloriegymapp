export default function TallyMarks({ n, color }) {
  const groups = [];
  let remaining = n;
  while (remaining > 0) {
    groups.push(Math.min(5, remaining));
    remaining -= 5;
  }
  return (
    <span style={{ display: "inline-flex", gap: "6px", alignItems: "flex-end" }}>
      {groups.map((g, gi) => (
        <span
          key={gi}
          style={{
            position: "relative",
            display: "inline-flex",
            width: g >= 5 ? "16px" : `${g * 4}px`,
            height: "18px",
          }}
        >
          {Array.from({ length: g }).map((_, i) => (
            <span
              key={i}
              style={{
                position: "absolute",
                left: `${i * 4}px`,
                bottom: 0,
                width: "2px",
                height: "18px",
                background: color,
                transform: g === 5 && i === 4 ? "rotate(35deg)" : "none",
                transformOrigin: "bottom",
              }}
            />
          ))}
        </span>
      ))}
    </span>
  );
}
