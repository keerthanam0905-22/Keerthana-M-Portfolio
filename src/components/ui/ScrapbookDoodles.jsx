export function PaperClipDoodle({ className = '' }) {
  return (
    <svg
      className={`doodle-svg doodle-paperclip ${className}`.trim()}
      viewBox="0 0 36 64"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 18V46C12 52.6274 17.3726 58 24 58C30.6274 58 36 52.6274 36 46V15C36 7.26801 29.732 1 22 1C14.268 1 8 7.26801 8 15V43C8 46.866 11.134 50 15 50C18.866 50 22 46.866 22 43V18"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        transform="translate(-4, 2) scale(0.9)"
      />
    </svg>
  );
}

export function StarDoodle({ className = '' }) {
  return (
    <svg
      className={`doodle-svg doodle-star ${className}`.trim()}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M16 2L19.4 11.6L29.5 12.2L21.6 18.6L24.2 28.5L16 22.8L7.8 28.5L10.4 18.6L2.5 12.2L12.6 11.6L16 2Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.18"
      />
    </svg>
  );
}

export function CurvedArrowDoodle({ className = '' }) {
  return (
    <svg
      className={`doodle-svg doodle-arrow ${className}`.trim()}
      viewBox="0 0 72 36"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 26C18 10 42 8 64 18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="4 4"
      />
      <path
        d="M57 10L66 19L54 22"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function WaxSealDoodle({ className = '' }) {
  return (
    <svg
      className={`doodle-svg doodle-seal ${className}`.trim()}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="24"
        cy="24"
        r="17"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="4 2"
      />
      <circle cx="24" cy="24" r="11" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M19 24L22.5 27.5L29.5 20"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
