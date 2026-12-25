export function SectionSkeleton({ className = "h-40" }: { className?: string }) {
  return <div className={`w-full animate-pulse rounded-xl bg-muted ${className}`} aria-hidden />;
}
