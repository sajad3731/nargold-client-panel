import type { CustomIconProps } from "./types";

export function TelegramOutlineIcon({ className, ...props }: CustomIconProps) {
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
        d="M10.4276 13.3007L8.48967 14.9555C8.14509 15.249 7.61076 15.065 7.52076 14.6215L6.78216 10.9874L3.2015 10.5333C2.38338 10.4295 2.23581 9.30733 2.9988 8.99517L16.4527 3.48886C17.022 3.25616 17.6171 3.7613 17.4801 4.3605L14.8384 15.9244C14.6933 16.5609 13.9036 16.788 13.4422 16.3266L9.04267 11.9279"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.78223 10.9852L12.8578 6.89453"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
