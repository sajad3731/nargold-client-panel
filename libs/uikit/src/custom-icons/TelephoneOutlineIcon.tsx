import type { CustomIconProps } from "./types";

export function TelephoneOutlineIcon({ className, ...props }: CustomIconProps) {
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
        fillRule="evenodd"
        clipRule="evenodd"
        d="M15.9975 9.77224C10.0675 9.77355 12.8242 14.2933 9.05037 14.2947C5.41016 14.2959 4 14.9771 4 10.3664C4.05708 9.84489 3.09837 5.21613 15.9975 5.21355C28.8964 5.21224 27.9429 9.841 28 10.3612C28 14.9848 26.5899 14.2907 22.9496 14.292C19.1745 14.292 21.9273 9.77224 15.9975 9.77224Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24.7467 14.6823L25.7429 21.3517C26.3552 24.5067 23.7387 26.7873 20.5589 26.7873H11.4273C8.24629 26.7873 5.84629 24.5067 6.26661 21.3517L7.25127 14.6823"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M18.9548 18.6688C18.9548 17.0368 17.6315 15.7136 15.9995 15.7136C14.3675 15.7136 13.0443 17.0368 13.0443 18.6688C13.0443 20.3008 14.3675 21.624 15.9995 21.624C17.6315 21.624 18.9548 20.3008 18.9548 18.6688Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
