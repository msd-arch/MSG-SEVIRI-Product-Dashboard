"use client";

export function LoadingState({ label = "Loading manifest…" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-dim">
      <div className="spinner" aria-hidden />
      <p>{label}</p>
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div className="mx-auto max-w-xl py-20 text-center">
      <p className="text-lg font-semibold text-red-300">Couldn&apos;t load the catalog.</p>
      <p className="mt-2 text-sm text-dim">{message}</p>
      <p className="mt-4 text-sm text-faint">
        Make sure <code className="rounded bg-elev px-1.5 py-0.5 text-accent">public/msg_products/manifest.json</code>{" "}
        exists, then reload.
      </p>
    </div>
  );
}

export function EmptyState({ onReset }: { onReset?: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 py-24 text-center text-dim">
      <p>No images match these filters.</p>
      {onReset && (
        <button
          onClick={onReset}
          className="rounded-lg border border-app bg-elev-2 px-4 py-2 text-sm text-dim transition-colors hover:text-main"
        >
          Reset filters
        </button>
      )}
    </div>
  );
}
