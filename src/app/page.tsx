const floatingBooks = [
  { left: "8%", delay: "0s", duration: "14s", size: "text-2xl" },
  { left: "22%", delay: "4s", duration: "18s", size: "text-xl" },
  { left: "40%", delay: "8s", duration: "16s", size: "text-3xl" },
  { left: "62%", delay: "2s", duration: "20s", size: "text-xl" },
  { left: "78%", delay: "6s", duration: "15s", size: "text-2xl" },
  { left: "92%", delay: "10s", duration: "17s", size: "text-xl" },
];

// Fixed positions so server and client render the same markup
const sparkles = [
  { top: "12%", left: "15%", delay: "0s", size: 4 },
  { top: "20%", left: "82%", delay: "1.2s", size: 3 },
  { top: "35%", left: "6%", delay: "2.4s", size: 3 },
  { top: "68%", left: "12%", delay: "0.6s", size: 5 },
  { top: "78%", left: "88%", delay: "1.8s", size: 4 },
  { top: "55%", left: "94%", delay: "3s", size: 3 },
  { top: "8%", left: "55%", delay: "2s", size: 3 },
  { top: "86%", left: "45%", delay: "0.9s", size: 4 },
  { top: "45%", left: "28%", delay: "3.6s", size: 2 },
  { top: "30%", left: "70%", delay: "2.7s", size: 2 },
];

const latinTitle = "NAGARIK BOI".split("");
const titleWords = ["নাগরিক", "বই"];

export default function Home() {
  return (
    <main className="animated-bg relative flex flex-1 items-center justify-center overflow-hidden px-6 pt-6 pb-20 text-center text-white">
      {/* Slowly rotating light rays */}
      <div aria-hidden className="rays pointer-events-none absolute top-1/2 left-1/2 h-[160vmax] w-[160vmax]" />

      {/* Subtle moving grid */}
      <div aria-hidden className="grid-drift pointer-events-none absolute inset-0" />

      {/* Soft glowing blobs */}
      <div className="blob pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-emerald-300/20 blur-3xl" />
      <div className="blob blob-delay pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-[#f5c542]/15 blur-3xl" />

      {/* Twinkling sparkles */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {sparkles.map((s, i) => (
          <span
            key={i}
            className="sparkle absolute rounded-full bg-[#f5c542]"
            style={{ top: s.top, left: s.left, width: s.size, height: s.size, animationDelay: s.delay }}
          />
        ))}
      </div>

      {/* Floating books drifting upward */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {floatingBooks.map((b, i) => (
          <span
            key={i}
            className={`float-up absolute bottom-[-3rem] opacity-0 ${b.size}`}
            style={{ left: b.left, animationDelay: b.delay, animationDuration: b.duration }}
          >
            📖
          </span>
        ))}
      </div>

      <div className="relative max-w-xl">
        {/* Icon with orbiting rings */}
        <div className="pop-in relative mx-auto mb-6 flex h-32 w-32 items-center justify-center">
          <span aria-hidden className="orbit-ring absolute inset-0 rounded-full border-2 border-dashed border-[#f5c542]/50" />
          <span aria-hidden className="orbit-ring-rev absolute inset-3 rounded-full border border-white/25" />
          <span aria-hidden className="orbit absolute inset-0">
            <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-[#f5c542] shadow-[0_0_12px_#f5c542]" />
          </span>
          <span aria-hidden className="orbit-slow absolute inset-3">
            <span className="absolute top-1/2 -right-1 h-2 w-2 -translate-y-1/2 rounded-full bg-emerald-200 shadow-[0_0_10px_#a7f3d0]" />
          </span>
          <span className="bob text-6xl">📚</span>
        </div>

        <h1 className="text-5xl font-bold sm:text-6xl">
          {titleWords.map((w, i) => (
            <span
              key={w}
              className="word-in shine-text inline-block"
              style={{ animationDelay: `${0.3 + i * 0.25}s, ${1.4 + i * 0.25}s` }}
            >
              {w}
              {i < titleWords.length - 1 ? " " : ""}
            </span>
          ))}
        </h1>

        <div aria-label="NAGARIK BOI" className="mt-2 text-lg tracking-[0.2em] opacity-80">
          {latinTitle.map((c, i) => (
            <span
              key={i}
              aria-hidden
              className="letter-in inline-block"
              style={{ animationDelay: `${0.8 + i * 0.05}s` }}
            >
              {c === " " ? " " : c}
            </span>
          ))}
        </div>

        <div className="draw-line mx-auto mt-4 h-px w-40 bg-gradient-to-r from-transparent via-[#f5c542] to-transparent" />

        <div className="fade-up" style={{ animationDelay: "1.3s" }}>
          <div className="pulse-ring shimmer mt-6 mb-3 inline-block rounded-full border-2 border-[#f5c542] px-6 py-2.5 text-xl font-semibold text-[#f5c542]">
            <span className="swing mx-1 inline-block">🚧</span> Under Construction{" "}
            <span className="swing mx-1 inline-block" style={{ animationDelay: "-0.6s" }}>🚧</span>
          </div>
        </div>

        {/* Construction progress bar */}
        <div className="fade-up mx-auto mb-5 w-56" style={{ animationDelay: "1.45s" }}>
          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div className="progress-fill stripes h-full rounded-full" />
          </div>
        </div>

        <p className="fade-up text-lg leading-relaxed opacity-90" style={{ animationDelay: "1.6s" }}>
          আমাদের ওয়েবসাইটের কাজ চলছে। খুব শীঘ্রই আসছি!
        </p>
        <p className="fade-up text-lg leading-relaxed opacity-90" style={{ animationDelay: "1.75s" }}>
          Our website is under construction. Coming soon!
        </p>

        <div className="fade-up mt-6 flex justify-center gap-2" style={{ animationDelay: "1.9s" }}>
          <span className="dot h-2.5 w-2.5 rounded-full bg-[#f5c542]" />
          <span className="dot h-2.5 w-2.5 rounded-full bg-[#f5c542]" style={{ animationDelay: "0.2s" }} />
          <span className="dot h-2.5 w-2.5 rounded-full bg-[#f5c542]" style={{ animationDelay: "0.4s" }} />
        </div>
      </div>

      {/* Moving waves along the bottom */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-24 overflow-hidden">
        <svg className="wave absolute bottom-0 h-full w-[200%]" viewBox="0 0 1440 100" preserveAspectRatio="none">
          <path
            fill="rgba(255,255,255,0.05)"
            d="M0 50 C 180 90 360 10 540 50 S 900 90 1080 50 S 1260 10 1440 50 V100 H0 Z"
          />
        </svg>
        <svg className="wave wave-slow absolute bottom-0 h-3/4 w-[200%]" viewBox="0 0 1440 100" preserveAspectRatio="none">
          <path
            fill="rgba(245,197,66,0.06)"
            d="M0 60 C 240 20 480 100 720 60 S 1200 20 1440 60 V100 H0 Z"
          />
        </svg>
      </div>

      {/* Bottom bar: copyright left, managed-by right */}
      <footer
        className="fade-up absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 px-4 py-4 text-xs sm:px-8 sm:text-sm"
        style={{ animationDelay: "2.1s" }}
      >
        <div className="text-left opacity-70">
          © 2026 নাগরিক বই. All rights reserved.
        </div>
        <div className="text-right opacity-80">
          Managed by{" "}
          <a
            href="https://ntecway.com"
            target="_blank"
            rel="noopener noreferrer"
            className="link-sweep relative font-semibold text-[#f5c542]"
          >
            Ntecway
          </a>
        </div>
      </footer>
    </main>
  );
}
