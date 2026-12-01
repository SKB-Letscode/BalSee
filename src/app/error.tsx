"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24">
      <h1 className="font-display text-5xl">The atelier is briefly out of reach.</h1>
      <p className="mt-4 text-muted-foreground">The drop did not load. Try once more.</p>
      <button type="button" onClick={reset} className="mt-8 h-12 bg-primary px-6 text-primary-foreground">
        Try again
      </button>
    </div>
  );
}
