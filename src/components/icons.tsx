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

// Google artwork: https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg
// Copyright (c) 2016 Google Inc. All rights reserved.
export function GoogleIcon() {
  return <svg viewBox="0 0 118 120" className="h-6 w-6" aria-hidden="true">
    <path d="M117.6,61.3636364 C117.6,57.1090909 117.218182,53.0181818 116.509091,49.0909091 L60,49.0909091 L60,72.3 L92.2909091,72.3 C90.9,79.8 86.6727273,86.1545455 80.3181818,90.4090909 L80.3181818,105.463636 L99.7090909,105.463636 C111.054545,95.0181818 117.6,79.6363636 117.6,61.3636364 L117.6,61.3636364 Z" fill="#4285F4" />
    <path d="M60,120 C76.2,120 89.7818182,114.627273 99.7090909,105.463636 L80.3181818,90.4090909 C74.9454545,94.0090909 68.0727273,96.1363636 60,96.1363636 C44.3727273,96.1363636 31.1454545,85.5818182 26.4272727,71.4 L6.38181818,71.4 L6.38181818,86.9454545 C16.2545455,106.554545 36.5454545,120 60,120 L60,120 Z" fill="#34A853" />
    <path d="M26.4272727,71.4 C25.2272727,67.8 24.5454545,63.9545455 24.5454545,60 C24.5454545,56.0454545 25.2272727,52.2 26.4272727,48.6 L26.4272727,33.0545455 L6.38181818,33.0545455 C2.31818182,41.1545455 0,50.3181818 0,60 C0,69.6818182 2.31818182,78.8454545 6.38181818,86.9454545 L26.4272727,71.4 L26.4272727,71.4 Z" fill="#FBBC05" />
    <path d="M60,23.8636364 C68.8090909,23.8636364 76.7181818,26.8909091 82.9363636,32.8363636 L100.145455,15.6272727 C89.7545455,5.94545455 76.1727273,0 60,0 C36.5454545,0 16.2545455,13.4454545 6.38181818,33.0545455 L26.4272727,48.6 C31.1454545,34.4181818 44.3727273,23.8636364 60,23.8636364 L60,23.8636364 Z" fill="#EA4335" />
  </svg>;
}

// Snapchat glyph: Simple Icons v16 (CC0), https://github.com/simple-icons/simple-icons
export function SnapchatIcon() {
  return <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
    <rect width="24" height="24" rx="5" fill="#FFFC00" />
    <path transform="translate(3 3) scale(.75)" fill="white" stroke="black" strokeWidth=".7" d="M12.206.793c.99 0 4.347.276 5.93 3.821.529 1.193.403 3.219.299 4.847l-.003.06c-.012.18-.022.345-.03.51.075.045.203.09.401.09.3-.016.659-.12 1.033-.301.165-.088.344-.104.464-.104.182 0 .359.029.509.09.45.149.734.479.734.838.015.449-.39.839-1.213 1.168-.089.029-.209.075-.344.119-.45.135-1.139.36-1.333.81-.09.224-.061.524.12.868l.015.015c.06.136 1.526 3.475 4.791 4.014.255.044.435.27.42.509 0 .075-.015.149-.045.225-.24.569-1.273.988-3.146 1.271-.059.091-.12.375-.164.57-.029.179-.074.36-.134.553-.076.271-.27.405-.555.405h-.03c-.135 0-.313-.031-.538-.074-.36-.075-.765-.135-1.273-.135-.3 0-.599.015-.913.074-.6.104-1.123.464-1.723.884-.853.599-1.826 1.288-3.294 1.288-.06 0-.119-.015-.18-.015h-.149c-1.468 0-2.427-.675-3.279-1.288-.599-.42-1.107-.779-1.707-.884-.314-.045-.629-.074-.928-.074-.54 0-.958.089-1.272.149-.211.043-.391.074-.54.074-.374 0-.523-.224-.583-.42-.061-.192-.09-.389-.135-.567-.046-.181-.105-.494-.166-.57-1.918-.222-2.95-.642-3.189-1.226-.031-.063-.052-.15-.055-.225-.015-.243.165-.465.42-.509 3.264-.54 4.73-3.879 4.791-4.02l.016-.029c.18-.345.224-.645.119-.869-.195-.434-.884-.658-1.332-.809-.121-.029-.24-.074-.346-.119-1.107-.435-1.257-.93-1.197-1.273.09-.479.674-.793 1.168-.793.146 0 .27.029.383.074.42.194.789.3 1.104.3.234 0 .384-.06.465-.105l-.046-.569c-.098-1.626-.225-3.651.307-4.837C7.392 1.077 10.739.807 11.727.807l.419-.015h.06z" />
  </svg>;
}
