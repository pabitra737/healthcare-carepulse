"use client";

import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";

const HomeLanding = () => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [activeRoute, setActiveRoute] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [isVideoLoading, setIsVideoLoading] = useState(false);
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void router.prefetch("/patients/login");
    void router.prefetch("/doctors/login");
    void router.prefetch("/?admin=true");

    const frame = requestAnimationFrame(() => setIsMounted(true));
    const scheduleVideoLoad = () => {
      const idleCallback = window.requestIdleCallback?.(
        () => {
          setShouldLoadVideo(true);
          setIsVideoLoading(true);
        },
        { timeout: 1200 }
      );

      const fallback = window.setTimeout(() => {
        setShouldLoadVideo(true);
        setIsVideoLoading(true);
      }, 250);

      return () => {
        if (typeof idleCallback === "number") {
          window.cancelIdleCallback?.(idleCallback);
        }
        window.clearTimeout(fallback);
      };
    };

    const cleanupVideo = scheduleVideoLoad();

    return () => {
      cancelAnimationFrame(frame);
      cleanupVideo();
    };
  }, [router]);

  const handleNavigation = (path: string) => {
    setActiveRoute(path);

    startTransition(() => {
      router.push(path);
    });
  };

  return (
    <main
      onMouseMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;

        spotlightRef.current?.style.setProperty("--spotlight-x", `${x}%`);
        spotlightRef.current?.style.setProperty("--spotlight-y", `${y}%`);
      }}
      className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-10 sm:px-10"
    >
      <Image
        src="/assets/images/patient.jpg"
        alt="Doctor caring for patient"
        fill
        priority
        sizes="100vw"
        className={`pointer-events-none absolute inset-0 object-cover transition-opacity duration-500 ${
          shouldLoadVideo ? "opacity-0" : "opacity-100"
        }`}
      />
      {shouldLoadVideo && (
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          onCanPlayThrough={() => {
            setIsVideoReady(true);
            setIsVideoLoading(false);
          }}
          onError={() => {
            setShouldLoadVideo(false);
            setIsVideoLoading(false);
          }}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            isVideoReady ? "opacity-100" : "opacity-0"
          }`}
        >
          <source src="/assets/images/patients.mp4" type="video/mp4" />
        </video>
      )}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(13,15,16,0.72)_0%,rgba(13,15,16,0.84)_100%)]" />
      <div
        ref={spotlightRef}
        style={
          {
            background:
              "radial-gradient(560px circle at var(--spotlight-x, 50%) var(--spotlight-y, 50%), rgba(121, 181, 236, 0.2), transparent 56%)",
          } as CSSProperties
        }
        className="pointer-events-none absolute inset-0"
      />

      <div className="pointer-events-none absolute inset-0 opacity-25">
        <div className="absolute left-[8%] top-[18%] size-60 rounded-full bg-green-500/20 blur-[80px] floating-orb" />
        <div className="absolute right-[10%] top-[22%] size-72 rounded-full bg-blue-500/20 blur-[90px] floating-orb-delay" />
        <div className="absolute bottom-[12%] left-[44%] size-52 rounded-full bg-green-500/15 blur-[70px] floating-orb-slow" />
      </div>

      <section
        className={`home-hero relative z-10 flex w-full max-w-3xl flex-col items-center text-center ${
          isMounted ? "home-hero--visible" : ""
        }`}
      >
        <Image
          src="/assets/icons/logo-full.svg"
          width={220}
          height={46}
          alt="CarePulse"
          className="mb-10 h-10 w-auto"
          priority
        />

        <p className="mb-4 rounded-full border border-dark-500 bg-dark-400/70 px-4 py-1 text-xs font-medium uppercase tracking-[0.2em] text-dark-700 backdrop-blur-md">
          Digital Healthcare Platform
        </p>
        <h1 className="max-w-2xl text-balance text-4xl font-semibold leading-tight text-light-200 sm:text-5xl md:text-6xl">
          Better care starts with a cleaner workflow
        </h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-dark-700 sm:text-lg">
          Manage visits, records, and appointments in one secure space designed
          for both patients and doctors.
        </p>

        <div className="mt-12 flex w-full max-w-xl flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <Button
            type="button"
            size="lg"
            disabled={isPending}
            onClick={() => handleNavigation("/patients/login")}
            className={`home-cta group h-14 w-full rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 px-6 text-base font-semibold text-white shadow-[0_14px_35px_rgba(36,174,124,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:from-green-400 hover:to-green-500 hover:shadow-[0_20px_45px_rgba(36,174,124,0.45)] disabled:cursor-wait disabled:opacity-80 sm:w-[230px] ${
              isMounted ? "home-cta--visible" : ""
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {isPending && activeRoute === "/patients/login" ? (
                <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              ) : null}
              Login as Patient
            </span>
          </Button>

          <Button
            type="button"
            size="lg"
            disabled={isPending}
            onClick={() => handleNavigation("/doctors/login")}
            className={`home-cta home-cta--secondary group h-14 w-full rounded-xl border border-light-200/20 bg-dark-400/75 px-6 text-base font-semibold text-light-200 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-500/60 hover:bg-dark-300/85 hover:shadow-[0_14px_35px_rgba(21,36,50,0.45)] disabled:cursor-wait disabled:opacity-80 sm:w-[230px] ${
              isMounted ? "home-cta--visible" : ""
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {isPending && activeRoute === "/doctors/login" ? (
                <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              ) : null}
              Login as Doctor
            </span>
          </Button>
        </div>

        <div className="mt-12 text-sm text-dark-600">
          <Link href="/?admin=true" className="hover:text-green-500">
            Admin Access
          </Link>
        </div>
      </section>

      {isPending && (
        <div className="pointer-events-none absolute inset-0 z-20 bg-dark-300/30 backdrop-blur-[2px] transition-opacity duration-300" />
      )}

      {isVideoLoading && !isVideoReady ? (
        <div className="pointer-events-none absolute left-6 top-6 z-20 rounded-full border border-dark-500 bg-dark-400/70 px-4 py-2 text-xs font-medium text-light-200 shadow-lg backdrop-blur-md sm:left-10 sm:top-10">
          Loading background video...
        </div>
      ) : null}

      <style jsx>{`
        .home-hero {
          opacity: 0;
          transform: translateY(16px);
          transition:
            opacity 500ms ease,
            transform 500ms ease;
        }

        .home-hero--visible {
          opacity: 1;
          transform: translateY(0);
        }

        .home-cta {
          opacity: 0;
          transform: translateY(10px) scale(0.98);
          transition:
            opacity 450ms ease,
            transform 450ms ease,
            box-shadow 300ms ease,
            background-color 300ms ease,
            border-color 300ms ease;
        }

        .home-cta--secondary {
          transition-delay: 70ms;
        }

        .home-cta--visible {
          opacity: 1;
          transform: translateY(0) scale(1);
        }

        .floating-orb {
          animation: drift 12s ease-in-out infinite;
        }

        .floating-orb-delay {
          animation: drift 15s ease-in-out infinite reverse;
        }

        .floating-orb-slow {
          animation: drift 18s ease-in-out infinite;
        }

        @keyframes drift {
          0% {
            transform: translate3d(0, 0, 0) scale(1);
          }
          50% {
            transform: translate3d(10px, -18px, 0) scale(1.06);
          }
          100% {
            transform: translate3d(0, 0, 0) scale(1);
          }
        }
      `}</style>
    </main>
  );
};

export default HomeLanding;
