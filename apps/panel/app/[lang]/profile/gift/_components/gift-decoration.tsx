"use client";

import React from "react";
import Image from "next/image";

import { cn } from "@nargold/uikit";

/**
 * Decorative corner of the claim card: an amber glow behind a tilted 3D gift
 * box that bleeds past the card's left/bottom edges (the card clips it).
 * Purely presentational — hidden from assistive tech and from pointer events,
 * and dropped below `sm`, where the design has no illustration at all.
 *
 * Figma node 6785:6445. The glow is the design's blurred `amber/200` circle
 * reproduced in CSS rather than shipped as a raster, so it stays crisp.
 */
export function GiftDecoration() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-y-0 left-0 hidden w-[358px] select-none sm:block"
    >
      <div className="absolute top-[97px] -left-[45px] size-[303px] rounded-full bg-amber-200 opacity-70 blur-3xl sm:opacity-100 dark:bg-amber-700 dark:opacity-40" />
      <Image
        src="/assets/images/gift/gift-box-3d.png"
        alt=""
        width={325}
        height={325}
        priority
        className="absolute top-[30px] -left-[60px] size-[325px] max-w-none rotate-[24.62deg] object-contain"
      />
      <Light />
    </div>
  );
}

const stars = [
  { bottom: "8%", left: "4%", size: 2, rotate: 15 },
  { bottom: "12%", left: "10%", size: 4, rotate: -10 },
  { bottom: "20%", left: "5%", size: 4, rotate: 30 },
  { bottom: "19%", left: "12%", size: 6, rotate: 5 },
  { bottom: "33%", left: "20%", size: 1, rotate: -25 },
  { bottom: "-4%", left: "30%", size: 6, rotate: 40 },
  { bottom: "-5%", left: "35%", size: 2, rotate: -15 },
  { bottom: "19%", left: "30%", size: 1, rotate: 20 },
  { bottom: "1%", left: "40%", size: 3, rotate: -30 },
  { bottom: "44%", left: "60%", size: 3, rotate: 10 },
  { bottom: "6%", left: "65%", size: 6, rotate: 20 },
  { bottom: "38%", left: "67%", size: 7, rotate: 30 },
  { bottom: "2%", left: "80%", size: 2, rotate: 10 },
  { bottom: "20%", left: "85%", size: 2, rotate: 50 },
  { bottom: "44%", left: "10%", size: 3, rotate: 10 },
  { bottom: "6%", left: "25%", size: 6, rotate: 20 },
  { bottom: "38%", left: "37%", size: 7, rotate: 30 },
  { bottom: "2%", left: "40%", size: 2, rotate: 10 },
  { bottom: "20%", left: "45%", size: 2, rotate: 50 },
  { bottom: "8%", left: "84%", size: 2, rotate: 15 },
  { bottom: "12%", left: "70%", size: 4, rotate: -10 },
  { bottom: "20%", left: "90%", size: 4, rotate: 30 },
  { bottom: "19%", left: "82%", size: 6, rotate: 5 },
  { bottom: "43%", left: "60%", size: 1, rotate: -25 },
  { bottom: "50%", left: "75%", size: 6, rotate: 40 },
  { bottom: "-5%", left: "85%", size: 2, rotate: -15 },
  { bottom: "19%", left: "77%", size: 1, rotate: 20 },
  { bottom: "19%", left: "30%", size: 1, rotate: 20 },
  { bottom: "1%", left: "40%", size: 3, rotate: -30 },
  { bottom: "44%", left: "99%", size: 3, rotate: 10 },
  { bottom: "6%", left: "97%", size: 6, rotate: 20 },
  { bottom: "48%", left: "90%", size: 7, rotate: 30 },
  { bottom: "10%", left: "98%", size: 2, rotate: 10 },
  { bottom: "40%", left: "101%", size: 2, rotate: 50 },
  { bottom: "44%", left: "100%", size: 3, rotate: 10 },
  { bottom: "8%", left: "4%", size: 2, rotate: 15 },
  { bottom: "12%", left: "10%", size: 4, rotate: -10 },
  { bottom: "20%", left: "115%", size: 4, rotate: 30 },
  { bottom: "19%", left: "125%", size: 6, rotate: 5 },
  { bottom: "38%", left: "135%", size: 1, rotate: -25 },
  { bottom: "-4%", left: "145%", size: 6, rotate: 40 },
  { bottom: "44%", left: "99%", size: 3, rotate: 10 },
  { bottom: "6%", left: "97%", size: 2, rotate: 20 },
  { bottom: "48%", left: "90%", size: 1, rotate: 30 },
  { bottom: "10%", left: "98%", size: 0.5, rotate: 10 },
  { bottom: "40%", left: "101%", size: 1, rotate: 50 },
  { bottom: "44%", left: "100%", size: 1, rotate: 10 },
  { bottom: "8%", left: "110%", size: 4, rotate: 15 },
  { bottom: "12%", left: "120%", size: 4, rotate: -10 },
];

const Light = ({ className }: { className?: string }) => {
  return (
    <div className="absolute bottom-0 left-0 z-1 h-[150px] w-[150px]">
      <div
        className={cn(
          "absolute -bottom-28 left-6 h-full w-full rounded-full bg-[#FF5C00] blur-[50px]",
          className,
        )}
      />
      {stars.map((star, index) => (
        <Image
          key={index}
          src="/assets/images/result/result-light-star.webp"
          alt=""
          width={star.size}
          height={star.size}
          className="pointer-events-none absolute opacity-25 select-none"
          style={{
            bottom: star.bottom,
            left: star.left,
            transform: `rotate(${star.rotate ?? 0}deg)`,
          }}
        />
      ))}
    </div>
  );
};
