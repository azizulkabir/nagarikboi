export function BookMark() {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M7 11.5c6.4-2.2 12.1-1.2 17 3v25c-4.9-4.2-10.6-5.2-17-3v-25Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M41 11.5c-6.4-2.2-12.1-1.2-17 3v25c4.9-4.2 10.6-5.2 17-3v-25Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M12 18c3.2-.7 6-.2 8.5 1.3M12 24c3.2-.7 6-.2 8.5 1.3M36 18c-3.2-.7-6-.2-8.5 1.3M36 24c-3.2-.7-6-.2-8.5 1.3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function ArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M4 10h11m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SearchIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="m13.2 13.2 3.3 3.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {open ? (
        <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      ) : (
        <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      )}
    </svg>
  );
}
