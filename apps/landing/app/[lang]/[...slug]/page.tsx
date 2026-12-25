import { notFound } from "next/navigation";

// This segment always throws `notFound()`. Instant validation tries to render it
// and then reports that the throw blocked the check.
export const instant = false;

export default function CatchAll() {
  // Unmatched paths with at least one segment (e.g. /fa/asdasd) render not-found.tsx.
  notFound();
}
