"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-start px-4 py-24 sm:px-6">
      <p className="eyebrow text-muted-foreground">Something broke</p>
      <h1 className="mt-2 text-4xl text-ink">This page could not be rendered.</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
        {error.message || "An unexpected error occurred."}
        {error.digest ? ` (reference ${error.digest})` : ""}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-md bg-ink px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-ink/90"
      >
        Try again
      </button>
    </div>
  );
}
