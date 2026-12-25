"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";

import { cn, Skeleton } from "@nargold/uikit";

interface RemoteLogoImageProps {
  src: string | null | undefined;
  alt: string;
  size?: number;
  fallbackText?: string;
  className?: string;
  unoptimized?: boolean;
  rounded?: "full" | "none";
}

export function RemoteLogoImage({
  src,
  alt,
  size = 24,
  fallbackText,
  className,
  unoptimized = true,
  rounded = "full",
}: RemoteLogoImageProps) {
  const [isLoading, setIsLoading] = useState(Boolean(src));
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset the load state when the image source changes
    setIsLoading(Boolean(src));
    setHasError(false);
  }, [src]);

  const showFallback = !src || hasError;
  const initials = (fallbackText ?? alt).slice(0, 2).toUpperCase();

  if (showFallback) {
    return (
      <div
        className={cn(
          "flex shrink-0 items-center justify-center bg-muted font-bold text-foreground uppercase",
          rounded === "full" ? "rounded-full" : "rounded-none",
          className,
        )}
        style={{ width: size, height: size, fontSize: Math.max(size * 0.35, 10) }}
        aria-label={alt}
      >
        {initials}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden",
        rounded === "full" ? "rounded-full" : "rounded-none",
        className,
      )}
      style={{ width: size, height: size }}
    >
      {isLoading ? <Skeleton className="absolute inset-0 rounded-full" /> : null}
      <Image
        src={src}
        alt={alt}
        width={size}
        height={size}
        className={cn("size-full object-cover", isLoading && "opacity-0")}
        unoptimized={unoptimized}
        onLoad={() => setIsLoading(false)}
        onError={() => {
          setIsLoading(false);
          setHasError(true);
        }}
      />
    </div>
  );
}
