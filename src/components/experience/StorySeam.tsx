const traces = {
  network: [
    "M590 0 C780 126 960 -31 1200 67",
    "M640 0 C840 112 980 -15 1200 92",
    "M740 0 C930 64 1060 2 1200 115",
  ],
  laboratory: [
    "M0 60 C235 55 255 -6 460 24 S749 117 1200 5",
    "M0 82 C230 70 265 4 460 36 S754 126 1200 19",
    "M0 104 C230 86 298 26 480 46 S769 144 1200 37",
  ],
  applications: [
    "M0 86 C306 70 423 26 570 24 S906 62 1200 10",
    "M0 117 C318 92 410 40 569 36 S935 84 1200 29",
    "M0 139 C341 104 455 58 620 56 S918 110 1200 53",
  ],
  method: [
    "M120 0 C265 50 480 26 604 102",
    "M1100 0 C932 39 722 34 604 102",
    "M1200 45 C967 46 730 74 604 102",
  ],
  contact: [
    "M585 0 C553 87 242 -18 0 114",
    "M600 0 C548 98 269 0 0 154",
    "M604 0 C648 93 953 -10 1200 120",
    "M620 0 C672 106 937 15 1200 159",
  ],
} as const;

export function StorySeam({ tone }: { tone: keyof typeof traces }) {
  return (
    <div className={`story-seam story-seam--${tone}`} data-story-seam={tone} aria-hidden="true">
      <div className="story-seam-light" data-seam-light />
      <svg viewBox="0 0 1200 160" preserveAspectRatio="none">
        <g data-seam-traces>
          {traces[tone].map(path => <path key={path} d={path} vectorEffect="non-scaling-stroke" />)}
        </g>
      </svg>
    </div>
  );
}
