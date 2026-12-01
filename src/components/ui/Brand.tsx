export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="36"
      height="36"
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8 29V11l24 18V11M8 20l12-9 12 9-12 9-12-9Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="20" cy="20" r="3" fill="currentColor" />
    </svg>
  );
}

export function Brand() {
  return (
    <a className="brand" href="#inicio" aria-label="Neura Systems, início">
      <BrandMark />
      <span>
        neura<span className="brand-systems">systems</span>
      </span>
    </a>
  );
}
