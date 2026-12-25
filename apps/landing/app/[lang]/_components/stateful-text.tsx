import React from "react";

import { decimalize, formatNumberWithCommas } from "@nargold/utils";

interface Props {
  className?: string;
  children?: string | number;
  isColorful?: boolean;
  isPercentage?: boolean;
  showPlusIcon?: boolean;
}

const StatefulText = ({
  className,
  children,
  isColorful = false,
  isPercentage = false,
  showPlusIcon = false,
}: Props) => {
  return (
    <>
      {children === undefined || children === "" || children === 0 || Number.isNaN(children) ? (
        <div className={className}>-</div>
      ) : (
        <div
          className={`${className} ${isColorful ? toneClass(children) : ""}`}
          style={{ direction: "ltr" }}
        >
          {showPlusIcon && decimalize(children).greaterThan(0) && "+"}
          {formatNumberWithCommas(children)}
          {isPercentage && "%"}
        </div>
      )}
    </>
  );
};

function toneClass(value: string | number): string {
  const amount = decimalize(value);
  if (amount.isZero()) return "";
  return amount.greaterThan(0) ? "text-green-500" : "text-red-500";
}

export default StatefulText;
