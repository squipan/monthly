interface Props {
  className?: string;
}

export function AppLogo({ className = 'w-10 h-10 rounded-2xl' }: Props) {
  return (
    <svg
      viewBox="0 0 512 512"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 shadow-sm ${className}`}
      aria-label="Kakeibo logo"
    >
      <defs>
        <linearGradient id="appLogoBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDFBF8" />
          <stop offset="100%" stopColor="#EFE9DF" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" fill="url(#appLogoBg)" />
      <rect
        x="42"
        y="42"
        width="428"
        height="428"
        rx="92"
        fill="none"
        stroke="#E5DDD1"
        strokeWidth="6"
      />
      {/* Rounded roof arch */}
      <path
        d="M108 232 L240 116 C249 108 263 108 272 116 L404 232"
        fill="none"
        stroke="#2E2A26"
        strokeWidth="26"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Soft glow behind monogram */}
      <circle cx="256" cy="306" r="110" fill="#FFFFFF" opacity="0.72" />
      {/* Stylized S (peach, left) */}
      <path
        d="M244 252 C244 226 202 220 184 238 C168 254 176 280 206 290 C236 300 250 322 242 348 C232 376 184 380 166 358"
        fill="none"
        stroke="#C47660"
        strokeWidth="24"
        strokeLinecap="round"
      />
      {/* Stylized D (sage, right) */}
      <path
        d="M282 232 L282 368"
        stroke="#4F7E71"
        strokeWidth="24"
        strokeLinecap="round"
      />
      <path
        d="M282 232 C348 232 368 264 368 300 C368 336 348 368 282 368"
        fill="none"
        stroke="#4F7E71"
        strokeWidth="24"
        strokeLinecap="round"
      />
      {/* Shared honey dot */}
      <circle cx="261" cy="212" r="11" fill="#D49A3A" />
      {/* Subtle base line */}
      <line
        x1="168"
        y1="416"
        x2="344"
        y2="416"
        stroke="#CFC5B7"
        strokeWidth="10"
        strokeLinecap="round"
      />
    </svg>
  );
}
