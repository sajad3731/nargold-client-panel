import type { CustomIconProps } from "./types";

export function CustomWalletIcon(props: CustomIconProps) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <rect
        x="2.75"
        y="4.75"
        width="18.5"
        height="14.5"
        rx="3.25"
        stroke="currentcolor"
        strokeWidth="1.5"
      />
      <path
        d="M20 9H14C12.3431 9 11 10.3431 11 12C11 13.6569 12.3431 15 14 15H20"
        stroke="currentcolor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path d="M14 12H15" stroke="currentcolor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
