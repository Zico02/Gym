export default function Loading() {
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 motion-safe:animate-pulse sm:px-8 lg:grid-cols-2 lg:py-20" aria-busy="true">
      <div className="panel h-24" /><div className="panel h-[32rem]" />
    </div>
  );
}
