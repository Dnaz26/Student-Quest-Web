import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { ActionButton, Questy, Screen } from "@/components/ui";
import { LaunchOffer } from "@/components/LaunchOffer";
import { framesForAccount, signInWithEmail, profileFromAccount } from "@/lib/account";
import { COUNTRIES } from "@/onboarding/data";
import { useOnboarding } from "@/onboarding/store";
import { cn, digits, formatPhone } from "@/lib/utils";

export function WelcomeScreen() {
  const { t, push, locale, setLocale } = useOnboarding();
  // The language picker is gone, so nobody should be stuck in a saved non-English locale.
  useEffect(() => {
    if (locale !== "en") setLocale("en");
  }, [locale, setLocale]);

  return (
    <div className="app-bg relative flex min-h-dvh flex-col">
      <div className="mx-auto flex w-full max-w-[460px] flex-1 flex-col items-center justify-center px-5 py-16">
        <div className="relative">
          <span className="pointer-events-none absolute inset-[-30%] rounded-full bg-[radial-gradient(circle,rgba(47,107,255,.45),transparent_65%)] blur-xl" />
          <Questy size={150} />
        </div>
        <p className="mt-7 text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--accent-c)]">College, planned</p>
        <h1 className="mt-3 bg-[linear-gradient(180deg,#ffffff_20%,#9db8ff_120%)] bg-clip-text text-center text-[60px] leading-[0.95] text-transparent sm:text-[68px]">
          StudentQuest
        </h1>
        <p className="mt-4 max-w-[340px] text-center text-[16px] leading-relaxed text-[var(--ink-2)]">
          Dream schools, scores, and Questy in one place.
        </p>
        <div className="mt-8 w-full">
          <LaunchOffer />
        </div>
        <div className="mt-5 flex w-full flex-col gap-3">
          <ActionButton onClick={() => push({ step: "signup" })}>{t("Get Started")}</ActionButton>
          <ActionButton variant="white" onClick={() => push({ step: "login" })}>
            {t("Log In")}
          </ActionButton>
        </div>
        <button
          type="button"
          onClick={() => push({ step: "app" })}
          className="mt-6 w-full text-center text-[30px] font-bold text-[var(--ink-3)]"
        >
          {t("skip")}
        </button>
        <nav className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[13px] text-[var(--ink-3)]" aria-label="Public pages">
          <a href="/support" className="underline">Support</a>
          <a href="/privacy" className="underline">Privacy</a>
          <a href="/terms" className="underline">Terms</a>
        </nav>
      </div>
    </div>
  );
}

export function SignupScreen() {
  const { t, profile, update, push, progress } = useOnboarding();
  const [showPassword, setShowPassword] = useState(false);
  const [countryOpen, setCountryOpen] = useState(false);
  const country = COUNTRIES.find((item) => item.code === profile.country) ?? COUNTRIES[0];
  const phoneDigits = digits(profile.phone, country.code === "US" || country.code === "CA" ? 10 : 15);
  const nameReady = profile.name.trim().split(/\s+/).filter(Boolean).length >= 2;
  const ready =
    nameReady &&
    profile.username.trim().length >= 2 &&
    phoneDigits.length >= (country.code === "US" || country.code === "CA" ? 10 : 7) &&
    (profile.provider ? true : profile.password.length > 0);

  return (
    <Screen
      header="progress"
      progress={progress ?? 0.18}
      bubble={t("Let's create your profile!")}
      footer={
        <div className="flex flex-col gap-4">
          <nav className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-[14px] font-extrabold" aria-label="Public pages">
            <a href="/support" className="text-[#b7c6ff] underline">Support</a>
            <a href="/privacy" className="text-[#b7c6ff] underline">Privacy Policy</a>
            <a href="/terms" className="text-[#b7c6ff] underline">Terms of Service</a>
          </nav>
          <ActionButton enabled={ready} onClick={() => push({ step: "discovery" })}>
            {t("Continue")}
          </ActionButton>
        </div>
      }
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (ready) push({ step: "discovery" });
        }}
      >
        <div>
          <label className="sq-label" htmlFor="full-name">
            {t("FIRST & LAST NAME")}
          </label>
          <label className="field">
            <input
              id="full-name"
              value={profile.name}
              autoComplete="name"
              onChange={(event) => update({ name: event.target.value })}
            />
          </label>
        </div>
        <div>
          <label className="sq-label" htmlFor="username">
            {t("USERNAME")}
          </label>
          <label className="field">
            <span className="text-[18px] font-extrabold text-white">@</span>
            <input
              id="username"
              value={profile.username}
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="username"
              onChange={(event) => update({ username: event.target.value.replace(/\s/g, "") })}
            />
          </label>
        </div>
        <div className="relative">
          <label className="sq-label" htmlFor="phone">
            {t("PHONE NUMBER")}
          </label>
          <div className="field">
            <button
              type="button"
              onClick={() => setCountryOpen((open) => !open)}
              className="flex items-center gap-1.5 rounded-full bg-[#1a2148] px-2.5 py-1.5 text-[14px] font-extrabold text-white"
            >
              <span aria-hidden="true">{country.flag}</span>
              <span>{country.dial}</span>
              <span className="text-[10px] text-[#c5c8d6]">▼</span>
            </button>
            <input
              id="phone"
              inputMode="tel"
              autoComplete="tel"
              value={country.code === "US" || country.code === "CA" ? formatPhone(profile.phone) : profile.phone}
              onChange={(event) => update({ phone: digits(event.target.value, 15) })}
            />
          </div>
          {countryOpen ? (
            <div className="menu absolute right-0 left-0 z-20 mt-2 max-h-52 overflow-y-auto">
              {COUNTRIES.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => {
                    update({ country: item.code });
                    setCountryOpen(false);
                  }}
                >
                  <span>{item.flag}</span>
                  <span className="flex-1">{item.name}</span>
                  <span className="text-[#9aa0b4]">{item.dial}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
        <div>
          <label className="sq-label" htmlFor="password">
            {t("PASSWORD")}
          </label>
          <label className="field">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={profile.password}
              onChange={(event) => update({ password: event.target.value })}
            />
            <button
              type="button"
              aria-label={showPassword ? t("Hide password") : t("Show password")}
              onClick={() => setShowPassword((open) => !open)}
              className="text-[#9eb0e8]"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </label>
        </div>
      </form>
    </Screen>
  );
}

export function LoginScreen() {
  const { t, update, go, push } = useOnboarding();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ready = email.includes("@") && email.includes(".") && password.length >= 6;

  async function submit() {
    if (!ready || busy) return;
    setBusy(true);
    setError("");
    try {
      const account = await signInWithEmail(email.trim(), password);
      update(profileFromAccount(account));
      go(framesForAccount(account));
    } catch {
      setError(t("That email and password don't match an account."));
      setBusy(false);
    }
  }

  return (
    <Screen header="back" bubble={t("Welcome back. Log in to pick up where you left off.")} rocket="md">
      <form
        className="mx-auto flex w-full max-w-[420px] flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <label className="sq-label" htmlFor="login-email">{t("Email")}</label>
        <div className="field h-[56px]">
          <input id="login-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@school.edu" />
        </div>
        <label className="sq-label" htmlFor="login-password">{t("Password")}</label>
        <div className="field h-[56px]">
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <button type="button" aria-label={showPassword ? t("Hide password") : t("Show password")} onClick={() => setShowPassword((on) => !on)} className="text-[var(--ink-3)]">
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
        {error ? <p className="text-center text-[14px] text-[#ffb4c0]">{error}</p> : null}
        <ActionButton type="submit" enabled={ready && !busy}>{busy ? t("Logging in…") : t("Log In")}</ActionButton>
        <button type="button" onClick={() => push({ step: "forgot" })} className="text-center text-[13px] text-[var(--ink-3)] underline">
          {t("Forgot password?")}
        </button>
      </form>
    </Screen>
  );
}

export function ForgotScreen() {
  const { t, back, progress } = useOnboarding();
  const [value, setValue] = useState("");
  const [sent, setSent] = useState(false);
  const digitsOnly = digits(value, 15);
  const ready = value.includes("@") ? value.includes(".") : digitsOnly.length >= 7;

  return (
    <Screen
      header="back"
      progress={progress ?? 0}
      bubble={sent ? t("Check your messages for a reset link.") : t("Enter the phone or email on your account.")}
      rocket="md"
      footer={
        sent ? (
          <ActionButton onClick={back}>{t("Back to log in")}</ActionButton>
        ) : (
          <ActionButton enabled={ready} onClick={() => setSent(true)}>
            {t("Send reset link")}
          </ActionButton>
        )
      }
    >
      {sent ? null : (
        <label className="field">
          <input
            className="caps"
            aria-label={t("PHONE OR EMAIL")}
            placeholder={t("PHONE OR EMAIL")}
            autoCapitalize="none"
            autoComplete="username"
            value={value}
            onChange={(event) => setValue(event.target.value)}
          />
        </label>
      )}
    </Screen>
  );
}
