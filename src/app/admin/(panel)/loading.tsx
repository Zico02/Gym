export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="grid gap-4 motion-safe:animate-pulse">
      <div className="panel mb-4 h-11 w-56" />
      {[0, 1, 2, 3, 4].map((i) => <div key={i} className="panel h-16" />)}
    </div>
  );
}
