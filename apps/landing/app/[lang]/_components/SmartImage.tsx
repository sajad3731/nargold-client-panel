"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";

import { cn, Skeleton } from "@nargold/uikit";

interface SmartImageProps extends Omit<ImageProps, "src"> {
  src?: string | null;
  skeletonClassName?: string;
}

export default function SmartImage({
  src,
  alt,
  className,
  skeletonClassName,
  onLoad,
  ...props
}: SmartImageProps) {
  const [loaded, setLoaded] = useState(false);

  const isEmpty = !src || src.trim() === "";

  if (isEmpty) {
    return (
      <Skeleton className={skeletonClassName ?? className} aria-hidden="true" role="presentation" />
    );
  }

  return (
    <div className={cn("relative overflow-hidden", className)}>
      {/* Skeleton shown until image loads */}
      {!loaded && (
        <Skeleton
          className={skeletonClassName ?? className}
          aria-hidden="true"
          role="presentation"
        />
      )}

      <Image
        src={src}
        alt={alt}
        className={cn("transition-opacity duration-300", loaded ? "opacity-100" : "opacity-0")}
        onLoad={(e) => {
          setLoaded(true);
          onLoad?.(e);
        }}
        {...props}
      />
    </div>
  );
}
