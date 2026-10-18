import type { ToolId } from "@/lib/counseling";

export function ToolGlyph({ id }: { id: ToolId }) {
  if (id === "sat") return <SatGlyph />;
  if (id === "compare") return <CompareGlyph />;
  if (id === "aid") return <AidGlyph />;
  if (id === "essays") return <EssaysGlyph />;
  if (id === "schedule") return <ScheduleGlyph />;
  if (id === "plan") return <PlanGlyph />;
  if (id === "major") return <MajorGlyph />;
  if (id === "odds") return <OddsGlyph />;
  return <ForYouGlyph />;
}

function SatGlyph() {
  return (
    <svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true">
      <circle cx="18" cy="22" r="11" fill="#1d4ed8" opacity="0.25" />
      <circle cx="18" cy="22" r="8" fill="none" stroke="#60a5fa" strokeWidth="2" />
      <circle cx="18" cy="22" r="3.2" fill="#3b82f6" />
      <path d="M22 18 L34 6" stroke="#93c5fd" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M28 6 H34 V12" fill="none" stroke="#93c5fd" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CompareGlyph() {
  return (
    <svg width="48" height="42" viewBox="0 0 48 42" aria-hidden="true">
      <path d="M8 14 H40" stroke="#64748b" strokeWidth="2" strokeLinecap="round" />
      <path d="M24 10 V18" stroke="#64748b" strokeWidth="2" strokeLinecap="round" />
      <rect x="6" y="18" width="16" height="16" rx="4" fill="#2563eb" />
      <rect x="26" y="18" width="16" height="16" rx="4" fill="#ef4444" />
      <text x="14" y="30" textAnchor="middle" fill="white" fontSize="11" fontWeight="800" fontFamily="Nunito, sans-serif">D</text>
      <text x="34" y="30" textAnchor="middle" fill="white" fontSize="11" fontWeight="800" fontFamily="Nunito, sans-serif">S</text>
    </svg>
  );
}

function AidGlyph() {
  return (
    <svg width="48" height="42" viewBox="0 0 48 42" aria-hidden="true">
      <circle cx="16" cy="26" r="9" fill="#22c55e" />
      <circle cx="30" cy="24" r="9" fill="#eab308" />
      <text x="16" y="30" textAnchor="middle" fill="white" fontSize="11" fontWeight="800" fontFamily="Nunito, sans-serif">$</text>
      <text x="30" y="28" textAnchor="middle" fill="white" fontSize="11" fontWeight="800" fontFamily="Nunito, sans-serif">$</text>
      <path d="M30 8c2 3 6 4 8 3-2 2-2 5 0 7-4 0-7 2-8 5-1-3-4-5-8-5 2-2 2-5 0-7 2 1 6 0 8-3z" fill="#1d4ed8" />
      <rect x="33" y="6" width="8" height="3" rx="1" fill="#fbbf24" />
    </svg>
  );
}

function EssaysGlyph() {
  return (
    <svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true">
      <rect x="8" y="6" width="22" height="28" rx="4" fill="#dbeafe" />
      <path d="M13 14 H25 M13 19 H23 M13 24 H20" stroke="#64748b" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M24 22 L34 32" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" />
      <path d="M30 30 L35 34 L31 36 Z" fill="#f59e0b" />
      <path d="M30 8 l1.2 2.4 2.4.2-1.8 1.6.6 2.4L30 13.2 27.6 14.6l.6-2.4-1.8-1.6 2.4-.2z" fill="#fbbf24" />
    </svg>
  );
}

function ScheduleGlyph() {
  return (
    <svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true">
      <rect x="7" y="8" width="28" height="26" rx="6" fill="#2563eb" />
      <rect x="7" y="8" width="28" height="8" rx="4" fill="#1d4ed8" />
      <rect x="13" y="5" width="3" height="6" rx="1.5" fill="#93c5fd" />
      <rect x="26" y="5" width="3" height="6" rx="1.5" fill="#93c5fd" />
      <rect x="13" y="20" width="5" height="4" rx="1" fill="#dbeafe" />
      <rect x="20" y="20" width="5" height="4" rx="1" fill="#dbeafe" />
      <rect x="27" y="20" width="4" height="4" rx="1" fill="#dbeafe" />
      <rect x="13" y="26" width="5" height="4" rx="1" fill="#dbeafe" />
    </svg>
  );
}

function PlanGlyph() {
  return (
    <svg width="46" height="42" viewBox="0 0 46 42" aria-hidden="true">
      <path d="M12 14 L23 22 L34 12" fill="none" stroke="#60a5fa" strokeWidth="2" />
      <path d="M23 22 L18 30 L32 30" fill="none" stroke="#60a5fa" strokeWidth="2" />
      <circle cx="12" cy="12" r="4" fill="#2563eb" />
      <circle cx="34" cy="11" r="4" fill="#2563eb" />
      <circle cx="23" cy="22" r="4" fill="#3b82f6" />
      <circle cx="16" cy="32" r="3.5" fill="#1d4ed8" />
      <circle cx="33" cy="31" r="3.5" fill="#1d4ed8" />
    </svg>
  );
}

function MajorGlyph() {
  return (
    <svg width="44" height="42" viewBox="0 0 44 42" aria-hidden="true">
      <path d="M6 14 H18 L21 18 H38 V32 H6 Z" fill="#d6a35a" />
      <path d="M6 18 H38 V32 H6 Z" fill="#e8c07a" />
      <circle cx="30" cy="22" r="7" fill="none" stroke="#2563eb" strokeWidth="2.4" />
      <path d="M35 27 L40 32" stroke="#2563eb" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

function OddsGlyph() {
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
      <circle cx="22" cy="22" r="16" fill="none" stroke="#1e293b" strokeWidth="5" />
      <path d="M22 6 a16 16 0 1 1 -12 26" fill="none" stroke="#3b82f6" strokeWidth="5" strokeLinecap="round" />
      <text x="22" y="26" textAnchor="middle" fill="white" fontSize="11" fontWeight="800" fontFamily="Nunito, sans-serif">78%</text>
    </svg>
  );
}

function ForYouGlyph() {
  return (
    <svg width="44" height="42" viewBox="0 0 44 42" aria-hidden="true">
      <rect x="14" y="12" width="22" height="22" rx="4" fill="#1e3a8a" transform="rotate(8 25 23)" />
      <rect x="8" y="10" width="22" height="22" rx="4" fill="#2563eb" />
      <path d="M19 17.5 l1.2 2.5 2.7.3-2 1.9.6 2.7L19 23.6 16.5 25l.6-2.7-2-1.9 2.7-.3z" fill="white" />
    </svg>
  );
}
