export function PlayIcon({ paused = false }: { paused?: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      {paused ? (
        <path d="M7 5v10M13 5v10" stroke="currentColor" strokeWidth="2" />
      ) : (
        <path d="m7 4 9 6-9 6V4Z" fill="currentColor" />
      )}
    </svg>
  );
}
export function SparkIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="m12 2 2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8L12 2Z"
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </svg>
  );
}
export function CheckIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="m4 10 4 4 8-8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
