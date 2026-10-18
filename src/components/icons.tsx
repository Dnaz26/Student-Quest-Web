export function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 fill-white" aria-hidden="true">
      <path d="M14.5 3c.4 2.4 1.8 4.1 4.2 4.4v2.5c-1.4 0-2.7-.4-4.2-1.3v6.7c0 3.4-2.6 6.2-6.1 6.2S2.4 18.7 2.4 15.3c0-3.3 2.5-6 5.8-6.2v2.7c-1.6.2-2.8 1.6-2.8 3.4 0 1.9 1.5 3.4 3.4 3.4s3.3-1.5 3.3-3.5V3h2.4z" />
    </svg>
  );
}

export function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
      <defs>
        <linearGradient id="ig" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#FEDA77" />
          <stop offset="45%" stopColor="#F58529" />
          <stop offset="75%" stopColor="#DD2A7B" />
          <stop offset="100%" stopColor="#515BD4" />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="url(#ig)" strokeWidth="2" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="url(#ig)" strokeWidth="2" />
      <circle cx="17.2" cy="6.8" r="1" fill="url(#ig)" />
    </svg>
  );
}

export function YouTubeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
      <rect x="2" y="5" width="20" height="14" rx="4" fill="#FF0033" />
      <path d="M10 9.2v5.6l5-2.8-5-2.8z" fill="#fff" />
    </svg>
  );
}

export function MaleMark() {
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id="maleBg" cx="50%" cy="42%" r="62%">
          <stop offset="0%" stopColor="#3A56B4" />
          <stop offset="58%" stopColor="#1E3480" />
          <stop offset="100%" stopColor="#142456" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="100" fill="url(#maleBg)" />
      <path
        fill="#050508"
        d="M18 236 L64 168 C60 148 54 128 58 108 C62 82 78 58 104 48 C124 40 142 48 152 66 C158 78 156 88 148 94 L178 102 L150 112 C146 120 140 128 132 136 C140 150 136 166 130 184 L162 236 Z"
      />
    </svg>
  );
}

export function FemaleMark() {
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id="femaleBg" cx="50%" cy="42%" r="62%">
          <stop offset="0%" stopColor="#8A3E78" />
          <stop offset="55%" stopColor="#55224D" />
          <stop offset="100%" stopColor="#3A1634" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="100" fill="url(#femaleBg)" />
      <path
        fill="#050508"
        d="M182 236 L136 168 C140 148 146 128 142 108 C138 82 122 58 96 48 C76 40 58 48 48 66 C42 78 44 88 52 94 L22 102 L50 112 C54 120 60 128 68 136 C60 150 64 166 70 184 L38 236 Z"
      />
      <path fill="#050508" d="M96 46 C128 36 168 58 176 98 C180 128 166 158 148 176 C158 150 162 112 146 84 C134 66 116 52 96 46 Z" />
    </svg>
  );
}

export function ServiceIcon() {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
      <path
        fill="#fff"
        d="M11 16.2c.2-2.4 1.6-3.6 3.2-3.2.4 1.6-.2 2.8-1.2 3.6 1.8.2 3.2 1.2 3.6 2.8-1.6.8-3.4.6-4.8-.4-.6 1.6-2 2.6-3.8 2.4-1.4-.2-2.2-1.4-2-2.8.4-2.2 2.2-3.2 5-2.4z"
      />
      <path fill="#fff" d="M20.2 8.2l.7 1.8 1.8.2-1.5 1.1.6 1.8-1.6-1-1.6 1 .5-1.8-1.4-1.2 1.8-.2.7-1.7z" />
      <path fill="#fff" d="M24.4 12.4l.4 1 .9.1-.8.6.3 1-.8-.5-.8.5.3-1-.7-.6.9-.1.3-1z" />
    </svg>
  );
}

export function QuestionBadge() {
  return (
    <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-white text-[16px] font-black leading-none">
      ?
    </span>
  );
}

export function NumberBadge({ n }: { n: string }) {
  return (
    <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-white text-[14px] font-black leading-none">
      {n}
    </span>
  );
}
