import type { CustomIconProps } from "./types";

export function MessageInsightOutlineIcon({ className, ...props }: CustomIconProps) {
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
        d="M17.5 5.27477C17.5 3.89872 16.3807 2.7832 15 2.7832H5C3.61929 2.7832 2.5 3.89872 2.5 5.27477V12.5695C2.5 13.9456 3.61929 15.0611 5 15.0611H6.80165C7.13317 15.0611 7.45112 15.1923 7.68553 15.4259L9.11608 16.8517C9.60425 17.3382 10.3958 17.3382 10.8839 16.8517L12.3145 15.4259C12.5489 15.1923 12.8668 15.0611 13.1983 15.0611H15C16.3807 15.0611 17.5 13.9456 17.5 12.5695V5.27477Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.66829 10.8071V7.92788M9.99942 10.8072V6.36149M13.3313 10.8072V8.97225"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
