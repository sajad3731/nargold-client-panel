"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface DiamondSliderProps {
  /** Current value */
  value: number;
  /** Minimum value (default 0) */
  min?: number;
  /** Maximum value (default 100) */
  max?: number;
  /** Step size between marks (default 10) */
  step?: number;
  /** Called continuously while dragging / on key press */
  onValueChange?: (value: number) => void;
  /** Called once, when the drag/interaction ends */
  onValueCommit?: (value: number) => void;
  disabled?: boolean;
  className?: string;
  /** Reading direction. The slider itself is LTR regardless of page direction. */
  dir?: "ltr" | "rtl";
  /** Accessible label for the slider (required for screen readers) */
  "aria-label"?: string;
  /** Format the value shown to assistive tech, e.g. (v) => `${v}%` */
  formatValue?: (value: number) => string;
}

/**
 * A stepped range slider rendered as a row of diamond markers connected by a
 * line, matching the product's "level / share" progress UI:
 *
 *   ◆──◆──◇   ◇   ◇   ◇   ◇   ◇   ◇   ◇
 *         ^
 *         thumb (current value)
 *
 * - Every mark up to and including the current value is filled solid.
 * - The mark at the current value is also the interactive thumb (larger,
 *   filled, draggable, focusable).
 * - A line runs the full track (muted), solid/brighter from the start up to
 *   the thumb.
 * - Rendered left-to-right regardless of the surrounding page direction —
 *   pass dir="rtl" only if you specifically need the track itself mirrored.
 *
 * No external dependencies (no Radix, no animation libraries) — pointer
 * events + CSS only, consistent with the rest of the component set.
 */
export function DiamondSlider({
  value,
  min = 0,
  max = 100,
  step = 10,
  onValueChange,
  onValueCommit,
  disabled = false,
  className,
  dir = "ltr",
  formatValue,
  ...ariaProps
}: DiamondSliderProps) {
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  // Local value used while dragging so the UI tracks the pointer at 60fps
  // even before the parent re-renders with the committed value.
  const [dragValue, setDragValue] = React.useState<number | null>(null);

  const stepCount = Math.round((max - min) / step);
  const marks = React.useMemo(
    () => Array.from({ length: stepCount + 1 }, (_, i) => min + i * step),
    [min, step, stepCount],
  );

  const clamp = React.useCallback((v: number) => Math.min(max, Math.max(min, v)), [min, max]);

  const snapToStep = React.useCallback(
    (v: number) => {
      const snapped = Math.round((v - min) / step) * step + min;
      return clamp(snapped);
    },
    [min, step, clamp],
  );

  const currentValue = dragValue ?? clamp(value);
  const currentIndex = Math.round((currentValue - min) / step);
  const percent = (currentIndex / stepCount) * 100;

  // Kept in a ref (not a dependency) so valueFromClientX/handlePointerMove/
  // handlePointerUp stay stable identities across a single drag. If they
  // were recreated every time the value changes mid-drag, the cleanup
  // effect below would tear down the window listeners after every step —
  // which is exactly the "only moves one step" bug this fixes.
  const currentValueRef = React.useRef(currentValue);
  React.useLayoutEffect(() => {
    currentValueRef.current = currentValue;
  });

  const valueFromClientX = React.useCallback(
    (clientX: number) => {
      const track = trackRef.current;
      if (!track) return currentValueRef.current;
      const rect = track.getBoundingClientRect();
      let ratio = (clientX - rect.left) / rect.width;
      ratio = Math.min(1, Math.max(0, ratio));
      if (dir === "rtl") ratio = 1 - ratio;
      return snapToStep(min + ratio * (max - min));
    },
    [dir, min, max, snapToStep],
  );

  const handlePointerMove = React.useCallback(
    (e: PointerEvent) => {
      const next = valueFromClientX(e.clientX);
      setDragValue(next);
      onValueChange?.(next);
    },
    [valueFromClientX, onValueChange],
  );

  const handlePointerUp = React.useCallback(
    (e: PointerEvent) => {
      const next = valueFromClientX(e.clientX);
      setIsDragging(false);
      setDragValue(null);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      onValueChange?.(next);
      onValueCommit?.(next);
      window.removeEventListener("pointermove", handlePointerMove);
    },
    [valueFromClientX, onValueChange, onValueCommit, handlePointerMove],
  );

  const startDrag = (clientX: number) => {
    if (disabled) return;
    setIsDragging(true);
    // Force one consistent cursor for the whole drag instead of letting the
    // browser recompute it per-element — the thumb <button> remounts at a
    // new grid position every step (it swaps with a plain <span> marker),
    // and re-resolving `cursor` against whatever's momentarily under the
    // pointer is what caused the rapid flicker.
    document.body.style.cursor = "grabbing";
    document.body.style.userSelect = "none";
    const next = valueFromClientX(clientX);
    setDragValue(next);
    onValueChange?.(next);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp, { once: true });
  };

  React.useEffect(() => {
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [handlePointerMove, handlePointerUp]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    const forward = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
    const backward = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
    let next: number;

    switch (e.key) {
      case forward:
        next = clamp(currentValue + step);
        break;
      case backward:
        next = clamp(currentValue - step);
        break;
      case "Home":
        next = min;
        break;
      case "End":
        next = max;
        break;
      default:
        return;
    }

    e.preventDefault();
    onValueChange?.(next);
    onValueCommit?.(next);
  };

  return (
    <div
      className={cn("relative w-full py-3 select-none", disabled && "opacity-50", className)}
      dir={dir}
    >
      {/* Track */}
      <div
        ref={trackRef}
        role="presentation"
        className={cn("relative h-4 w-full", !disabled && "cursor-pointer")}
        // Inline style beats the Tailwind `cursor-pointer` class (and is
        // inherited by the plain <span> marks, which set no cursor of
        // their own) while dragging, so the cursor stays "grabbing" the
        // whole time instead of switching to "pointer" whenever the mouse
        // passes over the track background or a non-thumb mark.
        style={isDragging ? { cursor: "grabbing" } : undefined}
        onPointerDown={(e) => {
          // Ignore if the press started on the thumb itself; the thumb
          // has its own handler so it doesn't jump before dragging.
          if ((e.target as HTMLElement).dataset.slider === "thumb") return;
          startDrag(e.clientX);
        }}
      >
        {/* Base line (muted, full width). inset-x-0 is used instead of a
            logical inset because the line's width is symmetric — it looks
            identical in ltr and rtl, so no logical property is needed. */}
        <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-border" />

        {/* Active line (anchor -> thumb). "start-0" is Tailwind's logical
            inset-inline-start utility (NOT "inset-inline-start-0", which
            doesn't exist and was silently dropped before). */}
        <div
          className="absolute start-0 top-1/2 h-px -translate-y-1/2 bg-foreground transition-[width] duration-150 ease-linear"
          style={{ width: `${percent}%` }}
        />

        {/* Marks */}
        <div className="absolute inset-0 flex items-center justify-between">
          {marks.map((markValue, i) => {
            const isThumb = i === currentIndex;
            // Every mark up to and including the current value counts as
            // "passed" and is rendered filled; marks beyond it stay hollow.
            const isPassed = i <= currentIndex;

            if (isThumb) {
              return (
                <button
                  key={markValue}
                  type="button"
                  data-slider="thumb"
                  role="slider"
                  aria-valuemin={min}
                  aria-valuemax={max}
                  aria-valuenow={currentValue}
                  aria-valuetext={formatValue ? formatValue(currentValue) : String(currentValue)}
                  aria-disabled={disabled}
                  aria-label={ariaProps["aria-label"]}
                  disabled={disabled}
                  tabIndex={disabled ? -1 : 0}
                  onKeyDown={handleKeyDown}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    startDrag(e.clientX);
                  }}
                  className={cn(
                    "relative z-10 grid size-3.5 shrink-0 place-items-center rounded-[2px]",
                    "rotate-45 border-2 border-white bg-black",
                    "transition-transform duration-150 ease-out",
                    "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none",
                    !disabled && (isDragging ? "cursor-grabbing" : "cursor-grab"),
                    isDragging && "scale-110",
                  )}
                />
              );
            }

            return (
              <span
                key={markValue}
                aria-hidden="true"
                className={cn(
                  "relative z-10 size-2 shrink-0 rotate-45 rounded-[1.5px]",
                  isPassed ? "bg-foreground" : "border border-muted-foreground/50 bg-background",
                )}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
