import type { CustomIconProps } from "./types";

export function BookOutlineIcon({ className, ...props }: CustomIconProps) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...props}
    >
      <path
        d="M5.86963 13.3545H16.1977L16.2034 16.5037C16.2018 17.0542 15.755 17.4993 15.2045 17.4993H5.86963C4.72477 17.4993 3.7972 16.5718 3.7972 15.4269C3.7972 14.2821 4.72477 13.3545 5.86963 13.3545Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.7972 15.4276V4.65919C3.7972 3.46648 4.76368 2.5 5.95639 2.5H15.1988C15.7502 2.5 16.1977 2.94757 16.1977 3.49892V13.3552"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.58952 5.94238H9.87683M7.58952 9.264H12.126"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
