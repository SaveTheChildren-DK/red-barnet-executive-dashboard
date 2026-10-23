/** Centred spinner shown over a visual's area while its data loads. */
export function LoadingVisual() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="absolute inset-0 flex flex-col items-center justify-center gap-300"
    >
      <span
        aria-hidden
        className="h-10 w-10 animate-spin rounded-full border-4 border-border border-t-primary"
      />
      <span className="text-300 leading-300 font-bold text-muted-foreground">Loading visual</span>
    </div>
  );
}
