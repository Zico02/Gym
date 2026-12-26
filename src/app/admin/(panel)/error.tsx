"use client";

export default function PanelError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="panel max-w-lg p-7">
      <h1 className="mb-3 text-4xl text-white">This page could not load</h1>
      <p className="mb-6">The database may be unreachable. Your data has not been changed.</p>
      <button className="btn btn-gold" onClick={reset}>Try again</button>
    </div>
  );
}
