import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { Eye, EyeOff, Globe } from "lucide-react";
import { ActionButton, Questy, Screen } from "@/components/ui";
import { framesForAccount, openApprovedSession, profileFromAccount, type AccountView } from "@/lib/account";
import { claimLoginTicket, createLoginTicket, waitForPoll, type LoginTicket } from "@/lib/phoneLogin";
import { COUNTRIES } from "@/onboarding/data";
import { useOnboarding } from "@/onboarding/store";
import { cn, digits, formatPhone } from "@/lib/utils";

export function WelcomeScreen() {
  const { t, locale, setLocale, push } = useOnboarding();
  const [langOpen, setLangOpen] = useState(false);

  return (
    <div className="app-bg relative flex min-h-dvh flex-col">
      <button
        type="button"
        aria-label={t("Choose language")}
        aria-expanded={langOpen}
        onClick={() => setLangOpen((open) => !open)}
        className="absolute right-4 top-[max(14px,env(safe-area-inset-top))] z-20 grid h-10 w-10 place-items-center rounded-full border border-[#3a4168] text-white"
      >
        <Globe size={20} strokeWidth={1.75} />
      </button>
      {langOpen ? (
        <div className="menu absolute right-4 top-[max(60px,calc(env(safe-area-inset-top)+46px))] z-20 w-40">
          {(
            [
              ["en", "English"],
              ["es", "Español"],
            ] as const
          ).map(([code, label]) => (
            <button
              key={code}
              type="button"
              onClick={() => {
                setLocale(code);
                setLangOpen(false);
              }}
            >
              <span className={cn("flex-1", locale === code && "text-[#8eabff]")}>{label}</span>
              {locale === code ? <span>✓</span> : null}
            </button>
          ))}
        </div>
      ) : null}
      <div className="mx-auto grid w-full max-w-[1180px] flex-1 items-center gap-12 px-6 py-16 sm:grid-cols-2 sm:px-10">
        <div className="flex flex-col items-center">
          <div className="relative">
            <div className="absolute top-10 left-1/2 h-36 w-36 -translate-x-1/2 rounded-full bg-[#4a3498]/50 blur-3xl" />
            <Questy size={240} />
          </div>
          <h1 className="mt-2 text-center text-[44px] font-black tracking-[-0.03em] text-white">StudentQuest</h1>
        </div>
        <div className="mx-auto w-full max-w-[480px]">
        <div className="flex flex-col gap-4">
          <ActionButton onClick={() => push({ step: "signup" })}>{t("Get Started")}</ActionButton>
          <ActionButton variant="white" onClick={() => push({ step: "login" })}>
            {t("Log In")}
          </ActionButton>
        </div>
        <button
          type="button"
          onClick={() => push({ step: "app" })}
          className="mt-6 w-full text-center text-[15px] font-bold text-[#8e93a6]"
        >
          {t("skip")}
        </button>
        </div>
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
        <ActionButton enabled={ready} onClick={() => push({ step: "discovery" })}>
          {t("Continue")}
        </ActionButton>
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
  const { t, update, go } = useOnboarding();
  const [attempt, setAttempt] = useState(0);
  const [phase, setPhase] = useState<"loading" | "waiting" | "opening" | "error">("loading");
  const [qrUrl, setQrUrl] = useState("");
  const [expired, setExpired] = useState(false);
  const ticketRef = useRef<LoginTicket | null>(null);
  const finishRef = useRef<(account: AccountView) => void>(() => {});

  finishRef.current = (account) => {
    update(profileFromAccount(account));
    go(framesForAccount(account));
  };

  useEffect(() => {
    const controller = new AbortController();
    let alive = true;
    ticketRef.current = null;

    async function showTicket(becauseExpired: boolean) {
      if (!alive) return;
      setPhase("loading");
      if (becauseExpired) setExpired(true);
      let ticket: LoginTicket;
      let url: string;
      try {
        ticket = await createLoginTicket(controller.signal);
        url = await QRCode.toDataURL(ticket.qrPayload, {
          margin: 1,
          width: 320,
          errorCorrectionLevel: "M",
          color: { dark: "#070a16", light: "#ffffff" },
        });
      } catch (error) {
        if (!alive || (error instanceof DOMException && error.name === "AbortError")) return;
        ticketRef.current = null;
        setQrUrl("");
        setPhase("error");
        return;
      }
      if (!alive) return;
      ticketRef.current = ticket;
      setQrUrl(url);
      setExpired(becauseExpired);
      setPhase("waiting");

      while (alive) {
        try {
          await waitForPoll(1000, controller.signal);
        } catch {
          return;
        }
        const current = ticketRef.current;
        if (!alive || !current) return;
        if (Date.now() >= current.expiresAt) {
          ticketRef.current = null;
          await showTicket(true);
          return;
        }
        try {
          const claim = await claimLoginTicket(current, controller.signal);
          if (!alive) return;
          if (claim.status === "pending") continue;
          if (claim.status === "expired") {
            ticketRef.current = null;
            await showTicket(true);
            return;
          }
          ticketRef.current = null;
          setPhase("opening");
          const account = await openApprovedSession(claim.tokenHash);
          if (!alive) return;
          finishRef.current(account);
          return;
        } catch (error) {
          if (!alive || (error instanceof DOMException && error.name === "AbortError")) return;
          ticketRef.current = null;
          setPhase("error");
          return;
        }
      }
    }

    void showTicket(false);
    return () => {
      alive = false;
      ticketRef.current = null;
      controller.abort();
    };
  }, [attempt]);

  return (
    <Screen header="back" bubble={t("Log in with your iPhone")} rocket="md">
      <div className="mx-auto flex w-full max-w-[420px] flex-col items-center">
        {expired ? (
          <p className="mb-4 text-center text-[16px] font-extrabold text-[#ffb4c0]">{t("The last code expired.")}</p>
        ) : null}
        <p className="text-center text-[18px] font-extrabold leading-snug text-white">
          {t("Open the iPhone camera, scan the code, then tap Approve in the StudentQuest app.")}
        </p>
        <div className="mt-6 grid w-[min(100%,300px)] place-items-center rounded-[28px] bg-white p-4">
          {qrUrl ? (
            <img src={qrUrl} alt={t("Login code")} width={272} height={272} className="h-auto w-full" />
          ) : (
            <div className="grid aspect-square w-full place-items-center text-center text-[15px] font-extrabold text-[#5c657f]">
              {phase === "error" ? t("No code") : t("Preparing your code")}
            </div>
          )}
        </div>
        <p className="mt-4 text-center text-[14px] font-bold text-[#b7bdd2]">{t("This code lasts 3 minutes.")}</p>
        {phase === "opening" ? (
          <p className="mt-4 text-center text-[16px] font-extrabold text-white">{t("Opening your account")}</p>
        ) : null}
        {phase === "error" ? (
          <div className="mt-6 w-full">
            <p className="mb-4 text-center text-[16px] font-extrabold text-white">{t("The login could not start.")}</p>
            <ActionButton onClick={() => setAttempt((current) => current + 1)}>{t("Try again")}</ActionButton>
          </div>
        ) : null}
      </div>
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
