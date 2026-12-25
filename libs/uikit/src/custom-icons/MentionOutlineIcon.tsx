import type { CustomIconProps } from "./types";

export function MentionOutlineIcon({ className, ...props }: CustomIconProps) {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...props}
    >
      <path
        d="M20.8 11.5217V17.1987C20.8 19.1875 22.4112 20.7987 24.4 20.7987C26.6119 20.7987 28 18.9825 28 16C28 9.25145 22.6265 4 15.9987 4C9.37211 4 4 9.3734 4 16.0013C4 22.6279 9.3734 28 16.0013 28C18.4195 28 20.7767 27.2696 22.7655 25.9113"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M16.0005 11.1992C18.6509 11.1992 20.8005 13.3488 20.8005 15.9992C20.8005 18.6509 18.6509 20.7992 16.0005 20.7992C13.3501 20.7992 11.2005 18.6509 11.2005 15.9992C11.2005 13.3488 13.3501 11.1992 16.0005 11.1992Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
