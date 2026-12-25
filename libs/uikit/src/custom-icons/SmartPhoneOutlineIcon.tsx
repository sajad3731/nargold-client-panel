import type { CustomIconProps } from "./types";

export function SmartPhoneOutlineIcon({ className, ...props }: CustomIconProps) {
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
        d="M15.3123 5.51459L15.3132 14.4846C15.3132 16.15 13.9632 17.5 12.2977 17.5H7.70209C6.0375 17.5 4.6875 16.15 4.6875 14.4854L4.68668 5.51541C4.68668 3.85 6.03668 2.5 7.70128 2.5H12.2977C13.9623 2.5 15.3123 3.85 15.3123 5.51459Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.84117 5.57373H11.1609"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.0002 14.4422V14.402M10.0002 14.1911C9.885 14.1911 9.79167 14.2844 9.79167 14.3993C9.79167 14.5144 9.885 14.6078 10.0002 14.6078C10.1154 14.6078 10.2088 14.5144 10.2088 14.3993C10.2088 14.2844 10.1154 14.1911 10.0002 14.1911Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
