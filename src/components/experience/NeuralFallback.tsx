// Deterministic projection: the first paint remains complete without JavaScript or WebGL.
export function NeuralFallback() {
  const paths = Array.from({ length: 22 }, (_, ring) => {
    const angle = (ring / 22) * Math.PI * 2;
    const points = Array.from({ length: 181 }, (_, i) => {
      const t = (i / 180) * Math.PI * 2;
      const radius = 138 + 48 * Math.cos(3 * t) + 18 * Math.cos(angle);
      const x = radius * Math.cos(2 * t);
      const y = radius * Math.sin(2 * t);
      const z = 67 * Math.sin(3 * t) + 18 * Math.sin(angle);
      return `${(300 + x * 0.93 + z * 0.35).toFixed(2)},${(300 + y * 0.68 - z * 0.75).toFixed(2)}`;
    });
    return `M${points.join("L")}Z`;
  });
  return (
    <svg
      className="neural-fallback"
      viewBox="0 0 600 600"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="neural-halo">
          <stop stopColor="#217bc6" stopOpacity=".2" />
          <stop offset="1" stopColor="#080b10" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id="neural-line"
          x1="100"
          y1="100"
          x2="480"
          y2="530"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#b9f4ff" />
          <stop offset=".48" stopColor="#3273a8" />
          <stop offset="1" stopColor="#54c6ee" />
        </linearGradient>
      </defs>
      <circle cx="300" cy="300" r="290" fill="url(#neural-halo)" />
      <ellipse
        cx="300"
        cy="300"
        rx="262"
        ry="116"
        transform="rotate(-35 300 300)"
        stroke="#4d8aab"
        strokeOpacity=".3"
      />
      <ellipse
        cx="300"
        cy="300"
        rx="256"
        ry="142"
        transform="rotate(53 300 300)"
        stroke="#4d8aab"
        strokeOpacity=".2"
      />
      {paths.map((path, i) => (
        <path
          key={i}
          d={path}
          stroke="url(#neural-line)"
          strokeWidth=".9"
          opacity={0.25 + (i / 22) * 0.5}
        />
      ))}
      <circle cx="496" cy="156" r="4" fill="#b3eeff" />
      <circle cx="102" cy="438" r="3" fill="#54b8f4" />
    </svg>
  );
}
