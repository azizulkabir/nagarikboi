const floatingBooks = [
  { left: "8%", delay: "0s", duration: "14s", size: "text-2xl" },
  { left: "22%", delay: "4s", duration: "18s", size: "text-xl" },
  { left: "40%", delay: "8s", duration: "16s", size: "text-3xl" },
  { left: "62%", delay: "2s", duration: "20s", size: "text-xl" },
  { left: "78%", delay: "6s", duration: "15s", size: "text-2xl" },
  { left: "92%", delay: "10s", duration: "17s", size: "text-xl" },
];

export default function Home() {
  return (
    <main className="animated-bg relative flex flex-1 items-center justify-center overflow-hidden px-6 pt-6 pb-20 text-center text-white">
      {/* Soft glowing blobs */}
      <div className="blob pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-emerald-300/20 blur-3xl" />
      <div className="blob blob-delay pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-[#f5c542]/15 blur-3xl" />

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
        <div className="bob fade-up mb-4 text-6xl">📚</div>
        <h1 className="fade-up text-5xl font-bold sm:text-6xl" style={{ animationDelay: "0.15s" }}>
          নাগরিক বই
        </h1>
        <div
          className="fade-up mt-1 text-lg tracking-[0.2em] opacity-80"
          style={{ animationDelay: "0.3s" }}
        >
          NAGARIK BOI
        </div>
        <div className="fade-up" style={{ animationDelay: "0.45s" }}>
          <div className="pulse-ring shimmer mt-7 mb-4 inline-block rounded-full border-2 border-[#f5c542] px-6 py-2.5 text-xl font-semibold text-[#f5c542]">
            🚧 Under Construction 🚧
          </div>
        </div>
        <p className="fade-up text-lg leading-relaxed opacity-90" style={{ animationDelay: "0.6s" }}>
          আমাদের ওয়েবসাইটের কাজ চলছে। খুব শীঘ্রই আসছি!
        </p>
        <p className="fade-up text-lg leading-relaxed opacity-90" style={{ animationDelay: "0.7s" }}>
          Our website is under construction. Coming soon!
        </p>

        <div className="fade-up mt-6 flex justify-center gap-2" style={{ animationDelay: "0.85s" }}>
          <span className="dot h-2.5 w-2.5 rounded-full bg-[#f5c542]" />
          <span className="dot h-2.5 w-2.5 rounded-full bg-[#f5c542]" style={{ animationDelay: "0.2s" }} />
          <span className="dot h-2.5 w-2.5 rounded-full bg-[#f5c542]" style={{ animationDelay: "0.4s" }} />
        </div>
      </div>

      {/* Bottom bar: copyright left, managed-by right */}
      <footer
        className="fade-up absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 px-4 py-4 text-xs sm:px-8 sm:text-sm"
        style={{ animationDelay: "1s" }}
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
            className="font-semibold text-[#f5c542] underline-offset-4 transition hover:underline"
          >
            Ntecway
          </a>
        </div>
      </footer>
    </main>
  );
}
