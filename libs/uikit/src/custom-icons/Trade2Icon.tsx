export function Trade2Icon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M5 10L10 5" stroke="currentcolor" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 10L20 10" stroke="currentcolor" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 14L15 19" stroke="currentcolor" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 14L5 14" stroke="currentcolor" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
