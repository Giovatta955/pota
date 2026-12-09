// Illustrazione simbolo: una piccola mappa concettuale colorata dentro una sagoma morbida.
export function HeroMap() {
  const nodes = [
    { x: 150, y: 150, w: 120, label: "Inclusione", fill: "#0f6a6e", text: "#fff" },
    { x: 40, y: 50, w: 92, label: "L. 104/92", fill: "#ffd84d", text: "#1a1a1a" },
    { x: 260, y: 48, w: 70, label: "PEI", fill: "#fff", text: "#0c5659" },
    { x: 20, y: 250, w: 86, label: "ICF", fill: "#fff", text: "#0c5659" },
    { x: 250, y: 250, w: 96, label: "GLO", fill: "#ffd84d", text: "#1a1a1a" },
    { x: 165, y: 330, w: 92, label: "UDL", fill: "#fff", text: "#0c5659" },
  ];
  const c = (n: (typeof nodes)[number]) => ({ cx: n.x + n.w / 2, cy: n.y + 18 });
  const root = c(nodes[0]!);
  return (
    <svg viewBox="0 0 380 400" className="h-auto w-full" role="img" aria-label="Esempio di mappa concettuale">
      <path d="M190 8c70-6 150 24 176 92 26 70-4 128-26 180-24 58-80 116-158 112C104 388 36 340 14 270-8 200 2 128 40 76 74 30 122 14 190 8z" fill="#d5ecec" />
      <path d="M190 8c70-6 150 24 176 92 26 70-4 128-26 180-24 58-80 116-158 112C104 388 36 340 14 270-8 200 2 128 40 76 74 30 122 14 190 8z" fill="none" stroke="#0f6a6e" strokeOpacity=".15" strokeWidth="2" />
      {nodes.slice(1).map((n) => { const p = c(n); return <line key={n.label} x1={root.cx} y1={root.cy} x2={p.cx} y2={p.cy} stroke="#0f6a6e" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 7" />; })}
      {nodes.map((n) => (
        <g key={n.label}>
          <rect x={n.x} y={n.y} width={n.w} height="36" rx="18" fill={n.fill} stroke="#0f6a6e" strokeWidth="2" />
          <text x={n.x + n.w / 2} y={n.y + 23} textAnchor="middle" fontFamily="Inter Variable, sans-serif" fontWeight="700" fontSize="14" fill={n.text}>{n.label}</text>
        </g>
      ))}
    </svg>
  );
}
