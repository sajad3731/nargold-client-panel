/**
 * Trade-form icons from the "Simple Trade" Figma file. The path data is the
 * design's own; strokes and fills follow `currentColor` so they work in both
 * themes.
 */
import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const strokeProps = {
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  stroke: "currentColor",
} as const;

const thinStrokeProps = { ...strokeProps, strokeWidth: 1.5 } as const;

/** Limit order ("با قیمت مشخص"). */
export function TrendUpBoxIcon(props: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden {...props}>
      <path
        d="M21 7.78244V16.2171C21 19.1652 18.9188 21.0003 15.9736 21.0003H8.02638C5.08119 21.0003 3 19.1652 3 16.2162V7.78244C3 4.83433 5.08119 3.00027 8.02638 3.00027H15.9736C18.9188 3.00027 21 4.84308 21 7.78244Z"
        {...strokeProps}
      />
      <path d="M10.9277 9.20845L14.4995 8.50027L15.2074 12.0724" {...strokeProps} />
      <path d="M14.4993 8.50027L9.9653 15.2755L6.39931 12.8889L3.19922 17.2152" {...strokeProps} />
    </svg>
  );
}

/** Market order ("آسان و فوری"). */
export function FlashBoxIcon(props: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden {...props}>
      <path
        d="M16.2178 3H7.78314C4.84378 3 3 5.08119 3 8.02735V15.9736C3 18.9188 4.83503 21 7.78314 21H16.2169C19.1659 21 21 18.9188 21 15.9736V8.02735C21 5.08119 19.1659 3 16.2178 3Z"
        {...thinStrokeProps}
      />
      <path d="M11.9858 16.214L14.281 11.9991H9.71777L12.0111 7.78125" {...thinStrokeProps} />
    </svg>
  );
}

/** Filled circle with an x, used to clear an input. */
export function RemoveCircleIcon(props: IconProps) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M12.3883 12.3867C12.2667 12.5083 12.1067 12.57 11.9467 12.57C11.7858 12.57 11.6267 12.5083 11.5042 12.3867L9.99917 10.8808L8.49833 12.3817C8.25417 12.6258 7.85833 12.6258 7.61417 12.3817C7.37083 12.1375 7.37083 11.7425 7.61417 11.4983L9.115 9.9975L7.61333 8.495C7.36917 8.25083 7.36917 7.85583 7.61333 7.61167C7.8575 7.3675 8.2525 7.3675 8.49667 7.61167L9.99833 9.11333L11.5 7.6125C11.7442 7.36833 12.1392 7.36833 12.3833 7.6125C12.6275 7.85583 12.6275 8.25167 12.3833 8.49583L10.8825 9.9975L12.3883 11.5025C12.6325 11.7467 12.6325 12.1425 12.3883 12.3867ZM10 2.08333C5.635 2.08333 2.08333 5.63417 2.08333 10C2.08333 14.365 5.635 17.9167 10 17.9167C14.365 17.9167 17.9167 14.365 17.9167 10C17.9167 5.63417 14.365 2.08333 10 2.08333Z"
      />
    </svg>
  );
}

export function UpChartCircleAlertIcon(props: IconProps) {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden {...props}>
      <path
        d="M10.1667 19.118L13.9071 14.2579L18.1737 17.6079L21.8341 12.8835"
        {...thinStrokeProps}
      />
      <path
        d="M18.7603 4.31967C17.8741 4.11103 16.95 4.00065 16 4.00065C9.37211 4.00065 4 9.37405 4 16.0007C4 22.6285 9.37211 28.0007 16 28.0007C22.6279 28.0007 28 22.6285 28 16.0007C28 15.0049 27.8787 14.0375 27.6501 13.1124"
        {...thinStrokeProps}
      />
      <path
        d="M25.5976 4.00065C26.9241 4.00065 27.9999 5.07637 27.9999 6.40292C27.9999 7.72947 26.9241 8.80519 25.5976 8.80519C24.2711 8.80519 23.1953 7.72947 23.1953 6.40292C23.1953 5.07637 24.2711 4.00065 25.5976 4.00065Z"
        {...thinStrokeProps}
      />
    </svg>
  );
}

export function TransactionsUpCircleIcon(props: IconProps) {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden {...props}>
      <path d="M19.5156 21.6784H11.1529" {...thinStrokeProps} />
      <path d="M22.1823 17.6787H18.8739" {...thinStrokeProps} />
      <path d="M16.3776 10.0137L20.0601 10.0077L20.0659 13.6905" {...thinStrokeProps} />
      <path
        d="M20.064 10.0005L13.5213 16.8248L10.4482 13.7609L4.73959 19.6853"
        {...thinStrokeProps}
      />
      <path
        d="M28 16.0013C28 9.37471 22.6279 4.00131 16 4.00131C9.37211 4.00131 4 9.37471 4 16.0013C4 22.6292 9.37211 28.0013 16 28.0013C22.6279 28.0013 28 22.6292 28 16.0013Z"
        {...thinStrokeProps}
      />
    </svg>
  );
}

export function CircleChartIcon(props: IconProps) {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden {...props}>
      <path
        d="M24.4431 15.0512C23.9162 20.3572 19.4395 24.5012 13.9949 24.5012C8.19588 24.5012 3.49488 19.8001 3.49488 14.0012C3.49488 8.55652 7.63888 4.07979 12.9449 3.55298"
        {...thinStrokeProps}
      />
      <path
        d="M17.7955 9.80103C15.3235 13.295 11.2505 15.576 6.64486 15.576C5.59181 15.576 4.56661 15.4568 3.58203 15.2311"
        {...thinStrokeProps}
      />
      <path
        d="M17.6698 5.07614V3.50114M21.8061 6.18983L22.9198 5.07614M22.9305 10.3261H24.5055"
        {...thinStrokeProps}
      />
      <path d="M13.9949 9.80103H18.1949V14.0011" {...thinStrokeProps} />
    </svg>
  );
}

export function TargetIcon(props: IconProps) {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden {...props}>
      <path
        d="M27.3333 16C27.3333 9.74014 22.2588 4.66667 16.0007 4.66667C9.74116 4.66667 4.66667 9.74014 4.66667 16C4.66667 22.2598 9.74116 27.3333 16.0007 27.3333C22.2588 27.3333 27.3333 22.2598 27.3333 16Z"
        {...thinStrokeProps}
      />
      <path
        d="M21 16.0005C21 13.238 18.7608 11 16.0004 11C13.239 11 11 13.238 11 16.0005C11 18.7609 13.239 21 16.0004 21C18.7608 21 21 18.7609 21 16.0005Z"
        {...thinStrokeProps}
      />
      <path
        d="M25.5467 6.816L16 16.364M25.5467 6.816H28.3653M25.5467 6.816V4"
        {...thinStrokeProps}
      />
    </svg>
  );
}

/** Price going up (live price card, 30-day high). */
export function TrendUpIcon(props: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden {...props}>
      <path d="M16.0913 7.09137H20.9999V12" {...thinStrokeProps} />
      <path d="M20.9999 7.09033L13.2269 14.8634L9.13651 10.772L3 16.9086" {...thinStrokeProps} />
    </svg>
  );
}

/** Price going down (live price card, 30-day low). */
export function TrendDownIcon(props: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden {...props}>
      <path d="M16.0903 16.9095L20.9999 16.9096L20.999 12.0009" {...thinStrokeProps} />
      <path d="M21 16.9086L13.2269 9.13649L9.13654 13.2269L3 7.09033" {...thinStrokeProps} />
    </svg>
  );
}

/** Open the full chart. */
export function DiagonalMaximizeIcon(props: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden {...props}>
      <path
        d="M19.9998 19.9962L13.8706 13.8669M19.9892 14.3654L19.9998 19.9962L14.3692 19.9841"
        {...thinStrokeProps}
      />
      <path
        d="M4 4.00427L10.1306 10.1335M4.01072 9.6346L4 4.00427L9.63075 4.01591"
        {...thinStrokeProps}
      />
    </svg>
  );
}

/** Price alert bell. */
export function RingtoneMessageIcon(props: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden {...props}>
      <path
        d="M17.8382 9.1179C18.0853 11.4938 19.3755 11.5843 19.3755 13.9583C19.1565 16.596 16.8925 17.2411 11.9995 17.2411C7.10657 17.2411 4.84251 16.5863 4.62457 13.9583C4.62457 11.3343 6.2027 11.5016 6.2027 8.28019C6.2027 6.04144 8.01141 3.52928 10.8797 3"
        {...thinStrokeProps}
      />
      <path
        opacity="0.4"
        d="M9.92188 19.9678C10.4288 20.6012 11.1887 21.0001 12.0303 21.0001C12.8806 21.0001 13.6415 20.6012 14.1484 19.9678"
        {...thinStrokeProps}
      />
      <path
        opacity="0.4"
        d="M15.6596 3.09521C16.6199 3.09521 17.3992 3.87357 17.3992 4.83485C17.3992 5.79515 16.6199 6.57448 15.6596 6.57448C14.6993 6.57448 13.9199 5.79515 13.9199 4.83485C13.9199 3.87357 14.6993 3.09521 15.6596 3.09521Z"
        {...thinStrokeProps}
      />
    </svg>
  );
}
