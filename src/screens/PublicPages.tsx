import { useEffect, type ReactNode } from "react";
import { legalSections } from "@/lib/legal";
import privacyMd from "@/legal/PrivacyPolicy.md?raw";
import termsMd from "@/legal/TermsOfService.md?raw";

const SUPPORT_EMAIL = "support@studentquest.app";
const APPLE_CANCEL = "https://support.apple.com/en-us/118428";

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="app-bg min-h-dvh text-[#e7ebf8]">
      <div className="mx-auto w-full max-w-[760px] px-5 pb-16 pt-[max(24px,env(safe-area-inset-top))] sm:px-8">
        <a href="/" className="mb-6 flex items-center gap-3">
          <img src="/questy.png" alt="" className="h-14 w-14 object-contain" />
          <span className="text-[22px] font-black tracking-[-0.03em] text-white">StudentQuest</span>
        </a>
        <nav className="mb-8 flex flex-wrap gap-x-4 gap-y-2 text-[15px] font-extrabold" aria-label="Public pages">
          <a href="/support" className="text-[#b7c6ff] underline">
            Support
          </a>
          <a href="/privacy" className="text-[#b7c6ff] underline">
            Privacy Policy
          </a>
          <a href="/terms" className="text-[#b7c6ff] underline">
            Terms of Service
          </a>
        </nav>
        {children}
      </div>
    </div>
  );
}

function linkify(text: string) {
  const parts = text.split(/(https?:\/\/[^\s]+|support@studentquest\.app)/g);
  return parts.map((part, index) => {
    if (part === SUPPORT_EMAIL) {
      return (
        <a key={index} href={`mailto:${SUPPORT_EMAIL}`} className="font-extrabold text-[#b7c6ff] underline">
          {part}
        </a>
      );
    }
    if (part.startsWith("http://") || part.startsWith("https://")) {
      const href = part.replace(/[),.]+$/, "");
      const trailing = part.slice(href.length);
      return (
        <span key={index}>
          <a href={href} className="font-extrabold text-[#b7c6ff] underline" target={href.startsWith("https://studentquest.app") ? undefined : "_blank"} rel="noreferrer">
            {href}
          </a>
          {trailing}
        </span>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

export function SupportPage() {
  useEffect(() => {
    document.title = "StudentQuest Support";
  }, []);

  return (
    <Shell>
      <h1 className="text-[36px] font-black tracking-[-0.03em] text-white">StudentQuest Support</h1>
      <p className="mt-3 text-[17px] font-semibold leading-relaxed text-[#d5d8e8]">
        Email{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`} className="font-extrabold text-[#b7c6ff] underline">
          {SUPPORT_EMAIL}
        </a>{" "}
        for help with your account, a technical problem, or a feature in StudentQuest.
      </p>

      <section className="mt-8">
        <h2 className="text-[22px] font-black text-white">Account access</h2>
        <p className="mt-2 text-[16px] font-semibold leading-relaxed text-[#d5d8e8]">
          If you cannot sign in, email {linkify(SUPPORT_EMAIL)} and include the phone number or email on the account. We can help you get back in. Do not send your password or a verification code.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-[22px] font-black text-white">Technical problems and app features</h2>
        <p className="mt-2 text-[16px] font-semibold leading-relaxed text-[#d5d8e8]">
          Email us if a screen will not load, a score or dream school will not save, Questy does not reply, or you cannot find a feature. Name the screen you were using, such as Home, Dream Schools, Counseling, Discover, or Metrics.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-[22px] font-black text-white">Report a bug</h2>
        <p className="mt-2 text-[16px] font-semibold leading-relaxed text-[#d5d8e8]">Include these details in the email:</p>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-[16px] font-semibold leading-relaxed text-[#d5d8e8]">
          <li>What happened</li>
          <li>The steps that reproduce it</li>
          <li>The app version, if you have it</li>
          <li>The device model, such as iPhone 15 or the browser and computer you used on the website</li>
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="text-[22px] font-black text-white">Account deletion and privacy</h2>
        <p className="mt-2 text-[16px] font-semibold leading-relaxed text-[#d5d8e8]">
          Settings has Log Out. Log Out ends the session on that device. It does not delete the account. The website and the iPhone settings screen do not include a Delete Account button.
        </p>
        <p className="mt-3 text-[16px] font-semibold leading-relaxed text-[#d5d8e8]">
          To delete an account, email {linkify(SUPPORT_EMAIL)} from the email on the account, or include the phone number on the account, and ask us to delete it. When we can match the request, we delete the StudentQuest account data we control, including saved profiles and chats stored for that account. Deletion does not remove information already sent to the AI providers that answer Questy, and it does not remove any effect that information may already have had on an AI model. Information that exists only in your browser stays until you clear site data for studentquest.app.
        </p>
        <p className="mt-3 text-[16px] font-semibold leading-relaxed text-[#d5d8e8]">
          Privacy requests use the same email. The privacy policy is at{" "}
          <a href="/privacy" className="font-extrabold text-[#b7c6ff] underline">
            https://studentquest.app/privacy
          </a>
          .
        </p>
      </section>

      <section className="mt-8 rounded-[24px] border border-[#f5c451]/40 bg-[#1a1408] px-4 py-4">
        <h2 className="text-[20px] font-black text-[#f5c451]">Do not email secrets</h2>
        <p className="mt-2 text-[16px] font-semibold leading-relaxed text-[#f3e6c4]">
          Do not email your password, a verification code, a payment card number, or personal information we do not need to find the account or understand the problem.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-[22px] font-black text-white">Subscriptions</h2>
        <p className="mt-2 text-[16px] font-semibold leading-relaxed text-[#d5d8e8]">
          An Apple subscription is billed by Apple. Deleting the StudentQuest app does not cancel that subscription. Cancel or change it in your Apple account. Apple’s instructions are at{" "}
          <a href={APPLE_CANCEL} className="font-extrabold text-[#b7c6ff] underline" target="_blank" rel="noreferrer">
            https://support.apple.com/en-us/118428
          </a>
          .
        </p>
      </section>
    </Shell>
  );
}

export function PrivacyPage() {
  const sections = legalSections(privacyMd);
  useEffect(() => {
    document.title = "Privacy Policy — StudentQuest";
  }, []);

  return (
    <Shell>
      <div className="flex flex-col gap-8">
        {sections.map((section) => (
          <article key={section.id} id={section.id}>
            {section.level === 1 ? (
              <h1 className="text-[36px] font-black tracking-[-0.03em] text-white">{section.title}</h1>
            ) : (
              <h2 className="text-[22px] font-black text-white">{section.title}</h2>
            )}
            <div className="mt-3 whitespace-pre-wrap text-[16px] font-semibold leading-relaxed text-[#d5d8e8]">{linkify(section.body)}</div>
          </article>
        ))}
      </div>
    </Shell>
  );
}

export function TermsPage() {
  const sections = legalSections(termsMd);
  useEffect(() => {
    document.title = "Terms of Service — StudentQuest";
  }, []);

  return (
    <Shell>
      <div className="flex flex-col gap-8">
        {sections.map((section) => (
          <article key={section.id} id={section.id}>
            {section.level === 1 ? (
              <h1 className="text-[36px] font-black tracking-[-0.03em] text-white">{section.title}</h1>
            ) : (
              <h2 className="text-[22px] font-black text-white">{section.title}</h2>
            )}
            <div className="mt-3 whitespace-pre-wrap text-[16px] font-semibold leading-relaxed text-[#d5d8e8]">{linkify(section.body)}</div>
          </article>
        ))}
      </div>
    </Shell>
  );
}
