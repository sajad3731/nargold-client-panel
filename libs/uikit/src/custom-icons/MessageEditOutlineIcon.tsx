import type { CustomIconProps } from "./types";

export function MessageEditOutlineIcon({ className, ...props }: CustomIconProps) {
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
        fillRule="evenodd"
        clipRule="evenodd"
        d="M13.354 8.67842L12.6707 8.79267C12.1706 8.877 11.7287 8.45958 11.7831 7.95537L11.8593 7.25019C11.8966 6.90976 12.0384 6.58958 12.267 6.33426L15.245 3.08391C15.5968 2.70376 16.1901 2.68106 16.5703 3.03284L17.1992 3.61483C17.5794 3.96661 17.6021 4.55994 17.2503 4.94009L14.3048 8.15478C14.0568 8.432 13.7212 8.61683 13.354 8.67842Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.6667 2.7832H5C3.61929 2.7832 2.5 3.89872 2.5 5.27477V12.5695C2.5 13.9456 3.61929 15.0611 5 15.0611H6.80165C7.13317 15.0611 7.45112 15.1923 7.68553 15.4259L9.11608 16.8517C9.60425 17.3382 10.3958 17.3382 10.8839 16.8517L12.3145 15.4259C12.5489 15.1923 12.8668 15.0611 13.1983 15.0611H15C16.3807 15.0611 17.5 13.9456 17.5 12.5695V8.59683"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
