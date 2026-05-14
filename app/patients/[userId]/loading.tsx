export default function Loading() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center px-6 py-10">
      <div className="w-full max-w-4xl space-y-6 rounded-3xl border border-dark-500 bg-dark-400/80 p-6 backdrop-blur-md sm:p-8">
        <div className="h-8 w-56 animate-pulse rounded-full bg-dark-300" />
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-4">
            <div className="h-14 animate-pulse rounded-xl bg-dark-300/70" />
            <div className="h-14 animate-pulse rounded-xl bg-dark-300/70" />
            <div className="h-14 animate-pulse rounded-xl bg-dark-300/70" />
            <div className="h-28 animate-pulse rounded-xl bg-dark-300/70" />
          </div>
          <div className="hidden rounded-2xl bg-dark-300/70 md:block" />
        </div>
      </div>
    </div>
  );
}
