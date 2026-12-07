import { coverThumb } from "@/lib/api";

const palettes = [
  ["#59684f", "#f5eedf"],
  ["#a66d4e", "#f9ead4"],
  ["#e9d9b9", "#514a3b"],
  ["#303d32", "#e8ddc8"],
  ["#c49b58", "#302d26"],
];

function pick(seed: string) {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return palettes[h % palettes.length];
}

/** Real cover when there is one, otherwise a printed-style placeholder. */
export function BookCover({ title, author, url, width = 400 }: { title: string; author?: string; url?: string; width?: number }) {
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="nb-cover-img" src={coverThumb(url, width)} alt={`${title} — প্রচ্ছদ`} loading="lazy" />;
  }
  const [bg, fg] = pick(title);
  return (
    <div className="nb-cover-fallback" style={{ background: bg, color: fg }} aria-label={`${title} — প্রচ্ছদ`}>
      <span className="nb-cover-title">{title}</span>
      {author && <span className="nb-cover-author">{author}</span>}
      <small>NAGARIK BOI</small>
    </div>
  );
}
