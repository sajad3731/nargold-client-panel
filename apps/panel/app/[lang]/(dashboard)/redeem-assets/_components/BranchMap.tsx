"use client";

import { useEffect, useRef, useState } from "react";
import { Expand } from "lucide-react";

interface BranchMapProps {
  latitude: number;
  longitude: number;
}

export function BranchMap({ latitude, longitude }: BranchMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onChange = () => setIsFullscreen(document.fullscreenElement === containerRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) void el.requestFullscreen?.();
    else void document.exitFullscreen?.();
  };

  const src = `data:text/html;charset=utf-8,${encodeURIComponent(`<body style="margin:0;display:grid;place-items:center;height:100vh;background:#f4f1e8;font:14px sans-serif;color:#7a6a3a">نقشه نمایشی (${latitude.toFixed(3)}, ${longitude.toFixed(3)})</body>`)}`;

  return (
    <div ref={containerRef} className="relative z-25 h-[220px] w-full overflow-hidden rounded-2xl">
      <iframe
        key={src}
        title="موقعیت شعبه حضوری نارگلد روی نقشه"
        src={src}
        className="absolute inset-0 size-full border-0"
        allowFullScreen
        loading="lazy"
      />

      <button
        type="button"
        onClick={toggleFullscreen}
        className="absolute right-3 bottom-3 z-26 flex h-9 w-9 items-center justify-center rounded-lg bg-white/90 shadow-md backdrop-blur transition hover:bg-white"
        aria-label={isFullscreen ? "خروج از تمام‌صفحه" : "نمایش تمام‌صفحه"}
      >
        <Expand className="h-4 w-4 text-gray-700" />
      </button>
    </div>
  );
}
