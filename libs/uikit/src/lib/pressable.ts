import type { KeyboardEvent } from "react";

/**
 * Props that make a non-button element behave like a button: focusable, announced as a
 * button, and activated by click, Enter or Space. Spread it onto the element:
 * `<div {...pressable(() => open())} />`. Prefer a real `<button>` in new code.
 */
export function pressable(onPress: () => void) {
  return {
    role: "button" as const,
    tabIndex: 0,
    onClick: onPress,
    onKeyDown: (event: KeyboardEvent) => {
      if (event.target !== event.currentTarget) return; // keys typed in a nested control
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onPress();
      }
    },
  };
}
