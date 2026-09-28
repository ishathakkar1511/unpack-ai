export default function LoadingState({ label = 'Loading' }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-muted" role="status">
      <span className="h-8 w-8 animate-spin rounded-full border border-line border-t-accent" aria-hidden="true" />
      <span className="text-sm tracking-wide">{label}</span>
    </div>
  );
}
