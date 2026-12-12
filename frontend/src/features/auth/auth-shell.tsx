import type { PropsWithChildren } from "react";

export function AuthShell({ children }: PropsWithChildren): React.ReactElement {
  return (
    <main className="grid min-h-screen bg-mist lg:grid-cols-[.9fr_1.1fr]">
      <section className="relative overflow-hidden bg-[linear-gradient(145deg,#d95d39,#f09a5d)] p-7 text-white sm:p-12">
        <div className="mx-auto max-w-md">
          <p className="text-xl font-black tracking-tight">SEATWISE</p>
          <div className="mt-10 hidden lg:block">
            <p className="text-sm font-bold uppercase tracking-[.25em] text-white/70">
              Tickets without friction
            </p>
            <h1 className="mt-4 text-5xl font-black leading-tight">
              Find the moments worth leaving home for.
            </h1>
            <ul className="mt-10 space-y-5 text-white/90">
              <li>⚡ Instant booking confirmation</li>
              <li>◉ Live seat availability</li>
              <li>↩ Easy cancellation when plans change</li>
            </ul>
            <div className="mt-12 rounded-[2rem] border border-dashed border-white/50 bg-white/10 p-7">
              <span className="text-sm font-bold">ADMIT ONE</span>
              <p className="mt-8 text-2xl font-black">
                Your next story starts here.
              </p>
            </div>
          </div>
          <p className="mt-3 lg:hidden">Plan something worth remembering.</p>
        </div>
      </section>
      <section className="grid place-items-center p-6 sm:p-10">
        <div className="w-full max-w-md animate-[fadeIn_.35s_ease-out]">
          {children}
          <p className="mt-10 text-center text-xs font-bold uppercase tracking-wider text-ink/40">
            Seatwise · Event tickets, simply
          </p>
        </div>
      </section>
    </main>
  );
}
