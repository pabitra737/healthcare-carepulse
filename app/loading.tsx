import Image from "next/image";

export default function Loading() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center px-6">
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dark-500 bg-dark-400/80 px-8 py-10 text-center text-white shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-md">
        <Image
          src="/assets/icons/logo-full.svg"
          alt="CarePulse"
          width={160}
          height={40}
          priority
        />
        <Image
          src="/assets/icons/loader.svg"
          alt="loading"
          width={40}
          height={40}
          className="animate-spin"
        />
        <p className="text-sm text-dark-700">Loading your page...</p>
      </div>
    </div>
  );
}
