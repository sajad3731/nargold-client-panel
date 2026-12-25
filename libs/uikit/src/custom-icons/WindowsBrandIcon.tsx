import type { CustomIconProps } from "./types";

export function WindowsBrandIcon(props: CustomIconProps) {
  return (
    <svg
      width={20}
      height={20}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M0 10C0 4.47715 4.47715 0 10 0C15.5228 0 20 4.47715 20 10C20 15.5228 15.5228 20 10 20C4.47715 20 0 15.5228 0 10Z"
        fill="white"
      />
      <path
        d="M14.999 10.2969L14.998 15.0312L9.5791 14.2666L9.57227 10.2881L14.999 10.2969ZM9.08496 10.2598L9.08789 14.2051L5.00391 13.6436L5.00293 10.2334L9.08496 10.2598ZM9.08887 9.80566L5.00391 9.8291L5 6.41992L9.08691 5.86328L9.08887 9.80566ZM14.999 9.75586L9.58008 9.79883V5.79102L14.999 5V9.75586Z"
        fill="#00ADEF"
      />
    </svg>
  );
}
