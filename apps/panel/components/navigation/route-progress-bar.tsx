"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export function RouteProgressBar() {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- start the progress animation on every route change
    setVisible(true);
    setProgress(8);

    intervalRef.current = setInterval(() => {
      setProgress((current) => (current >= 90 ? current : current + Math.random() * 12));
    }, 180);

    const completeTimer = window.setTimeout(() => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      setProgress(100);
      window.setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 220);
    }, 420);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      window.clearTimeout(completeTimer);
    };
  }, [pathname]);

  if (!visible && progress === 0) {
    return null;
  }

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-0.5 overflow-hidden bg-transparent"
    >
      <div
        className="h-full bg-brand transition-[width] duration-200 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
