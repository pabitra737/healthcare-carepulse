export default function Loading() {
  return (
    <div className="mx-auto flex min-h-[70dvh] max-w-7xl flex-col gap-4 px-4 py-6 sm:px-6">
      <div className="h-10 w-48 animate-pulse rounded-full bg-dark-400/80" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-28 animate-pulse rounded-2xl bg-dark-400/80"
          />
        ))}
      </div>
      <div className="space-y-3 rounded-2xl border border-dark-500 bg-dark-400/80 p-5">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-20 animate-pulse rounded-xl bg-dark-300/70"
          />
        ))}
      </div>
    </div>
  );
}
