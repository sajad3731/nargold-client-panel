/**
 * Zero-dependency full-screen loading UI for client-side route guards.
 * Keep this free of @nargold/uikit / Lottie so AuthGuard/GuestGuard stay light.
 */
export function AuthLoadingFallback({ message = "در حال بارگذاری..." }: { message?: string }) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <div
          className="h-8 w-8 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-primary"
          role="status"
          aria-label={message}
        />
        <p className="text-sm text-muted-foreground">{message}</p>
      </div>
    </div>
  );
}
