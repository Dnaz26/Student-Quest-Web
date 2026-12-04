import { useState, type ReactNode } from "react";
import { ArrowLeft, Bell, Bug, Check, ChevronRight, FileText, Globe, Headphones, Info, Mail, MessageSquare, Shield, Star, Users } from "lucide-react";
import { ActionButton, Questy } from "@/components/ui";
import { saveHomeProfile } from "@/lib/account";
import { legalSections } from "@/lib/legal";
import { armReminders, notificationPermission, openAppSettings, requestNotificationPermission } from "@/lib/reminders";
import { getSupabase } from "@/lib/supabase";
import { tierFor } from "@/lib/rank";
import { displayedScores } from "@/lib/scoring";
import { cn } from "@/lib/utils";
import privacyMd from "@/legal/PrivacyPolicy.md?raw";
import termsMd from "@/legal/TermsOfService.md?raw";
import { useOnboarding } from "@/onboarding/store";
import type { Locale, Profile } from "@/onboarding/types";

const INVITE_TEXT = "Join me on StudentQuest — build your college readiness profile. https://studentquest.app";
const SUPPORT_EMAIL = "support@studentquest.app";
const REVIEW_URL = "https://apps.apple.com/app/id6740000000?action=write-review";
const APP_VERSION = "1.0";

const LANGUAGES: { code: Locale; flag: string; title: string }[] = [
  { code: "en", flag: "🇺🇸", title: "English" },
  { code: "he", flag: "🇮🇱", title: "עברית" },
  { code: "zh", flag: "🇨🇳", title: "中国人" },
  { code: "hi", flag: "🇮🇳", title: "हिन्दी" },
  { code: "es", flag: "🇪🇸", title: "Español" },
  { code: "fr", flag: "🇫🇷", title: "Français" },
  { code: "de", flag: "🇩🇪", title: "Deutsch" },
  { code: "ru", flag: "🇷🇺", title: "Русский" },
  { code: "pt", flag: "🇧🇷", title: "Português" },
  { code: "it", flag: "🇮🇹", title: "Italiano" },
  { code: "ro", flag: "🇷🇴", title: "Română" },
  { code: "az", flag: "🇦🇿", title: "Azərbaycanca" },
  { code: "nl", flag: "🇳🇱", title: "Nederlands" },
];

const FAQ = [
  {
    id: "ovr",
    question: "What is OVR?",
    answer: "OVR is your overall readiness score across academics, testing, extracurriculars, essays, recommendations, and improvement trends.",
  },
  {
    id: "rank",
    question: "How are ranks calculated?",
    answer: "Your rank tier updates automatically from your OVR. Improve individual pillars in Update Your Journey to raise your rank over time.",
  },
  {
    id: "dream",
    question: "How do dream schools work?",
    answer: "Add target colleges on the Target tab to compare your profile against admitted-student benchmarks and receive tailored guidance.",
  },
  {
    id: "questy",
    question: "What can Questy help with?",
    answer: "Questy provides AI admissions coaching for essays, activities, testing strategy, and personalized next steps across StudentQuest.",
  },
  {
    id: "privacy",
    question: "Is my data private?",
    answer: "Your profile and Questy chats are saved for your account. Questy also sends your message and selected profile details to outside AI providers, and student information is used to improve Questy for students generally. Read the Privacy Policy for what is stored, who can see it, and how to ask for deletion.",
  },
  {
    id: "account",
    question: "How do I update my profile?",
    answer: "Open Settings, tap your profile card, and edit your name, username, or photo. Changes save instantly to your account.",
  },
];

const SOCIALS = [
  { name: "Instagram", href: "https://instagram.com/studentquestapp" },
  { name: "TikTok", href: "https://tiktok.com/@studentquestapp" },
  { name: "X", href: "https://x.com/studentquestapp" },
  { name: "YouTube", href: "https://youtube.com/@studentquestapp" },
];

type View = "root" | "edit" | "support" | "contact" | "bug" | "faq" | "language" | "privacy" | "terms" | "about";
type AlertKind = "enabled" | "denied" | null;

const glass = "rounded-2xl border border-white/8 bg-[#16161a]";

export function SettingsScreen({ onBack, onCounseling, onOpenRanks }: { onBack: () => void; onCounseling: () => void; onOpenRanks: () => void }) {
  const { profile, update, locale, setLocale, go } = useOnboarding();
  const [view, setView] = useState<View>("root");
  const [prompt, setPrompt] = useState(false);
  const [alert, setAlert] = useState<AlertKind>(null);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [inviteNote, setInviteNote] = useState("");
  const scores = displayedScores(profile);
  const tier = tierFor(scores.overall);
  const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(" ") || profile.name.trim() || "Student";
  const language = LANGUAGES.find((item) => item.code === locale) ?? LANGUAGES[0];

  function persist(patch: Partial<Profile>) {
    update(patch);
    void saveHomeProfile({ ...profile, ...patch });
  }

  function chooseLanguage(code: Locale) {
    setLocale(code);
    persist({ languageCode: code });
  }

  async function invite() {
    try {
      if (navigator.share) {
        await navigator.share({ text: INVITE_TEXT });
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(INVITE_TEXT);
    } catch {
      // The share text stays on screen when the clipboard is blocked.
    }
    setInviteNote(INVITE_TEXT);
  }

  function notifications() {
    const status = notificationPermission();
    if (status === "granted") setAlert("enabled");
    else if (status === "denied") setAlert("denied");
    else setPrompt(true);
  }

  async function allowNotifications() {
    setPrompt(false);
    const result = await requestNotificationPermission();
    if (result === "granted") armReminders();
    if (result === "denied" || result === "unsupported") setAlert("denied");
  }

  function logout() {
    update({ signedIn: false });
    go([{ step: "welcome" }]);
    void getSupabase()
      .auth.signOut()
      .catch(() => {
        // The remote profile stays. The website session still ends.
      });
  }

  return (
    <>
    <div className={cn(prompt && "blur-md")}>
      {view === "root" ? (
        <div>
          <Header title="Settings" onBack={onBack} />
          <div className={cn(glass, "flex w-full items-center gap-4 px-4 py-4 text-left")}><button type="button" onClick={() => setView("edit")} className="flex min-w-0 flex-1 items-center gap-4 text-left">
            <span className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full bg-[#070b18] text-xl font-black" style={{ boxShadow: `0 0 0 3px ${tier.color}` }}>
              {profile.photo ? <img src={profile.photo} alt="" className="h-full w-full object-cover" /> : initials(fullName === "Student" ? "" : fullName)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[20px] font-black">{fullName}</span>
              <span className="mt-1 inline-flex rounded-full px-2.5 py-0.5 text-[12px] font-black text-[#101426]" style={{ background: tier.color }}>
                {tier.name === "Masters" ? "Diamond" : tier.name}
              </span>
            </span>
            </button><button type="button" onClick={onOpenRanks} className="rounded-xl border border-blue-300/30 px-3 py-2 text-[15px] font-black text-white" aria-label={`Explore ranks, ${scores.overall} OVR`}>{scores.overall} OVR →</button>
          </div>

          <section className={cn(glass, "mt-4 px-4 py-4")}>
            <p className="text-[12px] font-black tracking-[0.16em] text-[#7f97ff]">ACCESS</p>
            <h2 className="mt-2 text-[28px] font-black">Free</h2>
            <p className="mt-1 text-[15px] font-semibold text-[#c5cbe2]">Every feature is included. Questy, Discover, and Update stay open.</p>
          </section>

          <p className="mb-3 mt-6 text-[13px] font-black tracking-[0.08em]">Quick Actions</p>
          <div className="grid grid-cols-4 gap-2">
            <Tile icon={<Users size={18} />} label="Invite Friends" onClick={() => void invite()} />
            <Tile icon={<Bell size={18} />} label="Notifications" onClick={notifications} />
            <a href="/support" className={cn(glass, "grid min-h-[92px] place-items-center px-1 py-3 text-center text-[12px] font-black leading-tight")}>
              <Headphones size={18} className="text-[#7f97ff]" />
              Support
            </a>
            <a href={REVIEW_URL} target="_blank" rel="noreferrer" className={cn(glass, "grid min-h-[92px] place-items-center px-1 py-3 text-center text-[12px] font-black leading-tight")}>
              <Star size={18} className="text-[#7f97ff]" />
              Review
            </a>
          </div>
          {inviteNote ? <p className={cn(glass, "mt-3 px-4 py-3 text-[14px] font-semibold leading-relaxed")}>{inviteNote}</p> : null}

          <p className="mb-3 mt-6 text-[13px] font-black tracking-[0.08em]">App</p>
          <div className={cn(glass, "overflow-hidden")}>
            <Row icon={<Globe size={18} />} title="Language" trailing={language.flag} onClick={() => setView("language")} />
            <Row icon={<Shield size={18} />} title="Privacy Policy" href="/privacy" />
            <Row icon={<FileText size={18} />} title="Terms of Service" href="/terms" />
            <Row icon={<Info size={18} />} title="About StudentQuest" onClick={() => setView("about")} />
          </div>

          <p className="mb-3 mt-7 text-[13px] font-black tracking-[0.08em]">Account</p>
          <button type="button" onClick={() => setConfirmLogout(true)} className="h-14 w-full rounded-2xl bg-[#dc2626] text-[17px] font-black">
            Log Out
          </button>
        </div>
      ) : null}

      {view === "edit" ? <EditProfile profile={profile} onBack={() => setView("root")} onSave={(patch) => { persist(patch); setView("root"); }} /> : null}
      {view === "support" ? <SupportHome onBack={() => setView("root")} onOpen={setView} /> : null}
      {view === "contact" ? <ContactSupport onBack={() => setView("support")} /> : null}
      {view === "bug" ? <BugReport onBack={() => setView("support")} /> : null}
      {view === "faq" ? <Faq onBack={() => setView("support")} /> : null}
      {view === "language" ? <LanguageList selected={locale} onBack={() => setView("root")} onSelect={chooseLanguage} /> : null}
      {view === "privacy" ? <LegalPage title="Privacy Policy" markdown={privacyMd} onBack={() => setView("root")} /> : null}
      {view === "terms" ? <LegalPage title="Terms of Service" markdown={termsMd} onBack={() => setView("root")} /> : null}
      {view === "about" ? <About onBack={() => setView("root")} onCounseling={onCounseling} /> : null}
    </div>

      {prompt ? (
        <div className="pointer-events-auto fixed inset-0 z-40 grid place-items-center bg-black/45 px-6 backdrop-blur-md">
          <div className={cn(glass, "w-full max-w-md px-6 py-6 text-center")}>
            <Bell className="mx-auto text-[#7f97ff]" />
            <h2 className="mt-4 text-[22px] font-black">Stay on Track with StudentQuest</h2>
            <p className="mt-2 text-[15px] font-semibold leading-relaxed text-[#c5cbe2]">
              Questy can ask for missing info, check in every 3 days, and send advice when a score can improve.
            </p>
            <div className="mt-5">
              <ActionButton onClick={() => void allowNotifications()}>Allow Notifications</ActionButton>
            </div>
            <button type="button" onClick={() => setPrompt(false)} className="mt-3 text-[15px] font-bold text-[#c5cbe2]">
              Not Now
            </button>
          </div>
        </div>
      ) : null}

      {alert ? (
        <Dialog
          body={
            alert === "enabled"
              ? "Notifications are already enabled for StudentQuest"
              : "Notifications are turned off for StudentQuest. Enable alerts, badges, and sounds in iPhone Settings"
          }
          confirm="Open Settings"
          dismiss={alert === "enabled" ? "OK" : "Cancel"}
          onConfirm={() => {
            openAppSettings();
            setAlert(null);
          }}
          onDismiss={() => setAlert(null)}
        />
      ) : null}

      {confirmLogout ? (
        <Dialog
          title="Log Out?"
          body="You will be returned to the sign-in screen and will need to sign in again to access your account."
          confirm="Log Out"
          dismiss="Cancel"
          danger
          onConfirm={() => void logout()}
          onDismiss={() => setConfirmLogout(false)}
        />
      ) : null}
    </>
  );
}

function Header({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div className="mb-6 flex items-center gap-3">
      <button type="button" aria-label="Back" onClick={onBack} className="grid h-11 w-11 place-items-center">
        <ArrowLeft size={26} />
      </button>
      <h1 className="text-[28px] font-black">{title}</h1>
    </div>
  );
}

function Tile({ icon, label, onClick }: { icon: ReactNode; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={cn(glass, "grid min-h-[92px] place-items-center px-1 py-3 text-center text-[12px] font-black leading-tight")}>
      <span className="text-[#7f97ff]">{icon}</span>
      {label}
    </button>
  );
}

function Row({ icon, title, trailing, onClick, href }: { icon: ReactNode; title: string; trailing?: string; onClick?: () => void; href?: string }) {
  const className = "flex w-full items-center gap-3 border-b border-white/8 px-4 py-4 text-left last:border-b-0";
  const body = (
    <>
      <span className="text-[#7f97ff]">{icon}</span>
      <span className="flex-1 text-[16px] font-extrabold">{title}</span>
      {trailing ? <span className="text-[20px]">{trailing}</span> : null}
      <ChevronRight size={16} className="text-white/40" />
    </>
  );
  if (href) {
    return (
      <a href={href} className={className}>
        {body}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={className}>
      {body}
    </button>
  );
}

function Dialog({
  title,
  body,
  confirm,
  dismiss,
  danger,
  onConfirm,
  onDismiss,
}: {
  title?: string;
  body: string;
  confirm: string;
  dismiss: string;
  danger?: boolean;
  onConfirm: () => void;
  onDismiss: () => void;
}) {
  return (
    <div className="pointer-events-auto fixed inset-0 z-50 grid place-items-center bg-black/55 px-6">
      <div role="alertdialog" className={cn(glass, "w-full max-w-sm px-5 py-5")}>
        {title ? <h2 className="text-[20px] font-black">{title}</h2> : null}
        <p className={cn("text-[15px] font-semibold leading-relaxed", title && "mt-2")}>{body}</p>
        <div className="mt-5 flex gap-3">
          <button type="button" onClick={onDismiss} className="h-11 flex-1 rounded-full bg-white/10 text-[15px] font-black">
            {dismiss}
          </button>
          <button type="button" onClick={onConfirm} className={cn("h-11 flex-1 rounded-full text-[15px] font-black", danger ? "bg-[#dc2626]" : "bg-[#2745c7]")}>
            {confirm}
          </button>
        </div>
      </div>
    </div>
  );
}

function EditProfile({ profile, onBack, onSave }: { profile: Profile; onBack: () => void; onSave: (patch: Partial<Profile>) => void }) {
  const [firstName, setFirstName] = useState(profile.firstName || profile.name.split(" ")[0] || "");
  const [lastName, setLastName] = useState(profile.lastName || profile.name.split(" ").slice(1).join(" "));
  const [username, setUsername] = useState(profile.username);
  const [photo, setPhoto] = useState(profile.photo);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const name = [firstName.trim(), lastName.trim()].filter(Boolean).join(" ");
        onSave({ firstName: firstName.trim(), lastName: lastName.trim(), name, username: username.trim(), photo });
      }}
    >
      <Header title="Edit Profile" onBack={onBack} />
      <label className="mx-auto grid h-28 w-28 cursor-pointer place-items-center overflow-hidden rounded-full bg-[#121833] text-3xl font-black">
        {photo ? <img src={photo} alt="" className="h-full w-full object-cover" /> : initials([firstName, lastName].filter(Boolean).join(" "))}
        <input
          aria-label="Profile photo"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => readPhoto(event.target.files?.[0], setPhoto)}
        />
      </label>
      <label className="field mt-4">
        <input aria-label="First name" placeholder="First name" value={firstName} onChange={(event) => setFirstName(event.target.value)} />
      </label>
      <label className="field mt-3">
        <input aria-label="Last name" placeholder="Last name" value={lastName} onChange={(event) => setLastName(event.target.value)} />
      </label>
      <label className="field mt-3">
        <input aria-label="Username" placeholder="Username" value={username} onChange={(event) => setUsername(event.target.value)} />
      </label>
      <div className="mt-4">
        <ActionButton type="submit">Save Changes</ActionButton>
      </div>
    </form>
  );
}

function SupportHome({ onBack, onOpen }: { onBack: () => void; onOpen: (view: View) => void }) {
  return (
    <div>
      <Header title="Support" onBack={onBack} />
      <section className={cn(glass, "px-5 py-6 text-center")}>
        <Questy size={96} bounce={false} />
        <h2 className="mt-3 text-[24px] font-black">How can we help?</h2>
        <p className="mt-2 text-[15px] font-semibold leading-relaxed text-[#c5cbe2]">
          Our team is here for admissions questions, account help, and product feedback.
        </p>
      </section>
      <div className="mt-4 flex flex-col gap-3">
        <SupportLink icon={<MessageSquare size={20} />} title="Contact Support" subtitle="Email us about your account, a bug, or a feature." onClick={() => onOpen("contact")} />
        <SupportLink icon={<Bug size={20} />} title="Report a Bug" subtitle="Share details and an optional screenshot." onClick={() => onOpen("bug")} />
        <SupportLink icon={<Info size={20} />} title="FAQ" subtitle="Search answers about StudentQuest." onClick={() => onOpen("faq")} />
        <SupportLink icon={<Mail size={20} />} title="Email Support" subtitle={SUPPORT_EMAIL} href={mailto("StudentQuest Help")} />
      </div>
    </div>
  );
}

function SupportLink({
  icon,
  title,
  subtitle,
  onClick,
  href,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  onClick?: () => void;
  href?: string;
}) {
  const className = cn(glass, "flex w-full items-center gap-3 px-4 py-4 text-left");
  const body = (
    <>
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#2745c7]/30 text-[#9aafff]">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] font-black">{title}</span>
        <span className="mt-0.5 block truncate text-[13px] font-semibold text-[#c5cbe2]">{subtitle}</span>
      </span>
      <ChevronRight size={16} className="text-white/40" />
    </>
  );
  if (href) {
    return (
      <a href={href} className={className}>
        {body}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={className}>
      {body}
    </button>
  );
}

function ContactSupport({ onBack }: { onBack: () => void }) {
  const categories = ["General", "Bug Report", "Feature Request", "Design Feedback", "Other"];
  const [category, setCategory] = useState(categories[0]);
  const [message, setMessage] = useState("");
  const ready = message.trim().length > 0;
  return (
    <div>
      <Header title="Contact Support" onBack={onBack} />
      <p className="mb-2 text-[11px] font-black tracking-[0.14em] text-[#7f97ff]">CATEGORY</p>
      <Chips options={categories} value={category} onChange={setCategory} />
      <p className="mb-2 mt-5 text-[11px] font-black tracking-[0.14em] text-[#7f97ff]">YOUR MESSAGE</p>
      <LimitedText value={message} onChange={setMessage} placeholder="Share your question, idea, or feedback." />
      <div className="mt-4">
        <ActionButton
          enabled={ready}
          onClick={() => {
            window.location.href = mailto("StudentQuest Support", `Category: ${category}\n\n${message.trim()}`);
          }}
        >
          Send Feedback
        </ActionButton>
      </div>
    </div>
  );
}

function BugReport({ onBack }: { onBack: () => void }) {
  const categories = ["App Crash", "UI Issue", "Data Sync", "Performance", "Other"];
  const [category, setCategory] = useState(categories[0]);
  const [description, setDescription] = useState("");
  const [shot, setShot] = useState<{ name: string; url: string } | null>(null);
  const ready = description.trim().length > 0;
  return (
    <div>
      <Header title="Report a Bug" onBack={onBack} />
      <Chips options={categories} value={category} onChange={setCategory} />
      <p className="mb-2 mt-5 text-[11px] font-black tracking-[0.14em] text-[#7f97ff]">DESCRIPTION</p>
      <LimitedText value={description} onChange={setDescription} placeholder="Describe what happened and how we can reproduce it." />
      <p className="mb-2 mt-5 text-[11px] font-black tracking-[0.14em] text-[#7f97ff]">SCREENSHOT (OPTIONAL)</p>
      <label className={cn(glass, "flex cursor-pointer items-center gap-3 px-4 py-4")}>
        {shot ? <img src={shot.url} alt="" className="h-16 w-16 rounded-xl object-cover" /> : <span className="grid h-16 w-16 place-items-center rounded-xl border border-[#7f97ff]/40 text-[#7f97ff]">Photo</span>}
        <span>
          <span className="block text-[16px] font-black">{shot ? "Screenshot attached" : "Attach screenshot"}</span>
          <span className="text-[13px] font-semibold text-[#c5cbe2]">Tap to choose from your library.</span>
        </span>
        <input
          aria-label="Screenshot"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
              if (typeof reader.result === "string") setShot({ name: file.name, url: reader.result });
            };
            reader.readAsDataURL(file);
          }}
        />
      </label>
      <div className="mt-4">
        <ActionButton
          enabled={ready}
          onClick={() => {
            const shotLine = shot ? `\n\nScreenshot: ${shot.name}` : "";
            window.location.href = mailto("StudentQuest Bug Report", `Category: ${category}\n\n${description.trim()}${shotLine}`);
          }}
        >
          Submit Bug Report
        </ActionButton>
      </div>
    </div>
  );
}

function Faq({ onBack }: { onBack: () => void }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const needle = query.trim().toLowerCase();
  const matches = FAQ.filter((item) => !needle || item.question.toLowerCase().includes(needle) || item.answer.toLowerCase().includes(needle));
  return (
    <div>
      <Header title="FAQ" onBack={onBack} />
      <label className={cn(glass, "flex items-center gap-3 px-4 py-3")}>
        <span className="text-[#7f97ff]">Search</span>
        <input aria-label="Search questions" placeholder="Search questions" value={query} onChange={(event) => setQuery(event.target.value)} className="w-full bg-transparent text-[16px] font-semibold outline-none" />
      </label>
      {matches.length === 0 ? (
        <p className="mt-4 px-1 text-[15px] font-semibold text-[#c5cbe2]">No results for "{query}".</p>
      ) : (
        <div className="mt-4 flex flex-col gap-3">
          {matches.map((item) => {
            const expanded = open === item.id;
            return (
              <button key={item.id} type="button" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : item.id)} className={cn(glass, "px-4 py-4 text-left")}>
                <span className="block text-[16px] font-black">{item.question}</span>
                {expanded ? <span className="mt-2 block text-[14px] font-semibold leading-relaxed text-[#c5cbe2]">{item.answer}</span> : null}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function LanguageList({ selected, onBack, onSelect }: { selected: Locale; onBack: () => void; onSelect: (code: Locale) => void }) {
  return (
    <div>
      <Header title="Language" onBack={onBack} />
      <div className="flex flex-col gap-3">
        {LANGUAGES.map((item) => (
          <button key={item.code} type="button" onClick={() => onSelect(item.code)} className={cn(glass, "flex items-center gap-3 px-4 py-4 text-left")}>
            <span className="text-[22px]">{item.flag}</span>
            <span className="flex-1 text-[17px] font-black">{item.title}</span>
            {selected === item.code ? <Check className="text-[#7f97ff]" aria-label="Selected" /> : null}
          </button>
        ))}
      </div>
    </div>
  );
}

function LegalPage({ title, markdown, onBack }: { title: string; markdown: string; onBack: () => void }) {
  const sections = legalSections(markdown);
  const [active, setActive] = useState(sections[0]?.id ?? "");
  return (
    <div>
      <Header title={title} onBack={onBack} />
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {sections.map((section) => (
          <button
            key={section.id}
            type="button"
            onClick={() => {
              setActive(section.id);
              document.getElementById(section.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className={cn("shrink-0 rounded-full px-3 py-2 text-[12px] font-black", active === section.id ? "bg-[#2745c7] text-white" : "bg-white/10 text-white/80")}
          >
            {section.title}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-4">
        {sections.map((section) => (
          <article key={section.id} id={section.id} className={cn(glass, "px-4 py-4")}>
            <h2 className={cn("font-black", section.level === 1 ? "text-[20px]" : "text-[17px]")}>{section.title}</h2>
            <p className="mt-3 whitespace-pre-wrap text-[15px] font-medium leading-relaxed text-white/90">{section.body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

function About({ onBack, onCounseling }: { onBack: () => void; onCounseling: () => void }) {
  return (
    <div>
      <Header title="About" onBack={onBack} />
      <div className="flex flex-col items-center px-2 text-center">
        <button type="button" aria-label="Chat with Questy" onClick={onCounseling} className="rounded-full">
          <Questy size={128} bounce={false} />
        </button>
        <p className="mt-2 text-[42px] font-black text-[#7f97ff]">StudentQuest</p>
        <p className="mt-3 text-[16px] font-semibold leading-relaxed">
          Helping students discover their best-fit colleges, improve admissions readiness, track academic progress, and achieve their goals with confidence.
        </p>
        <p className="mb-3 mt-8 text-[11px] font-black tracking-[0.16em] text-[#7f97ff]">CONNECT WITH US</p>
        <div className="flex flex-wrap justify-center gap-3">
          {SOCIALS.map((link) => (
            <a key={link.name} href={link.href} target="_blank" rel="noreferrer" className={cn(glass, "px-4 py-3 text-[14px] font-black")}>
              {link.name}
            </a>
          ))}
        </div>
        <p className="mt-6 text-[13px] font-semibold text-white/70">Version {APP_VERSION}</p>
      </div>
    </div>
  );
}

function Chips({ options, value, onChange }: { options: string[]; value: string; onChange: (value: string) => void }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {options.map((option) => (
        <button key={option} type="button" onClick={() => onChange(option)} className={cn("shrink-0 rounded-full px-4 py-2 text-[13px] font-black", value === option ? "bg-[#2745c7]" : "bg-white/10")}>
          {option}
        </button>
      ))}
    </div>
  );
}

function LimitedText({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return (
    <div>
      <textarea
        value={value}
        placeholder={placeholder}
        maxLength={2000}
        onChange={(event) => onChange(event.target.value.slice(0, 2000))}
        className={cn(glass, "min-h-[200px] w-full bg-transparent px-4 py-4 text-[16px] font-medium outline-none")}
      />
      <p className="mt-1 text-right text-[12px] font-semibold text-[#c5cbe2]">
        {value.length}/2000
      </p>
    </div>
  );
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function readPhoto(file: File | undefined, setPhoto: (value: string) => void) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === "string") setPhoto(reader.result);
  };
  reader.readAsDataURL(file);
}

function mailto(subject: string, body = "") {
  const url = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`;
  return body ? `${url}&body=${encodeURIComponent(body)}` : url;
}
