import Image from "next/image";

export default function Loading() {
  return (
    <div className="mx-auto flex min-h-[70dvh] max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex items-center justify-between gap-4 rounded-2xl border border-dark-500 bg-dark-400/80 px-5 py-4 backdrop-blur-md">
        <Image
          src="/assets/icons/logo-full.svg"
          alt="CarePulse"
          width={156}
          height={36}
          priority
        />
        <div className="h-10 w-32 animate-pulse rounded-full bg-dark-300" />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-28 animate-pulse rounded-2xl bg-dark-400/80"
          />
        ))}
      </div>

      <div className="space-y-4 rounded-2xl border border-dark-500 bg-dark-400/80 p-5 backdrop-blur-md">
        <div className="h-6 w-48 animate-pulse rounded-full bg-dark-300" />
        <div className="space-y-3">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-16 animate-pulse rounded-xl bg-dark-300/70"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
