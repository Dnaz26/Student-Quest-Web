import { QuestySplash } from "@/components/QuestySplash";
import { useEffect, useRef, useState } from "react";
import { armReminders } from "@/lib/reminders";
import { ActivityDetailScreen, ActivitiesScreen, ActivityLinesScreen, FinaleScreen, ImprovementScreen } from "@/screens/ActivityScreens";
import { APCoursesScreen, ClassesScreen, DreamScreen, MajorScreen, RecommendationsScreen, ScoresScreen } from "@/screens/AcademicScreens";
import { ForgotScreen, LoginScreen, SignupScreen, WelcomeScreen } from "@/screens/AuthScreens";
import { framesForAccount, loadAccount, profileFromAccount } from "@/lib/account";
import { getSupabase } from "@/lib/supabase";
import { DemographicsScreen, DiscoveryScreen, GenderScreen, GradeScreen } from "@/screens/ProfileScreens";
import { OnboardingProvider, useOnboarding } from "@/onboarding/store";
import { publicPageFromPath, type PublicPage } from "@/lib/publicRoute";
import { useTilt } from "@/lib/useTilt";
import { Backdrop } from "@/components/Backdrop";
import { CheckoutReturn, Paywall } from "@/components/Paywall";
import { PrivacyPage, SupportPage, TermsPage } from "@/screens/PublicPages";
import { SiteScreen } from "@/screens/SiteScreens";

function AccountRestore() {
  const { hydrated, update, go, setLocale } = useOnboarding();
  const actions = useRef({ update, go, setLocale });
  actions.current = { update, go, setLocale };

  useEffect(() => {
    if (!hydrated) return undefined;
    let alive = true;
    void (async () => {
      try {
        const { data, error } = await getSupabase().auth.getSession();
        if (!alive) return;
        if (error || !data.session) {
          actions.current.update({ signedIn: false, savedScores: null, rankTier: "" });
          return;
        }
        const account = await loadAccount();
        if (!alive) return;
        actions.current.update(profileFromAccount(account));
        if (account.language) actions.current.setLocale(account.language);
        actions.current.go(framesForAccount(account));
      } catch {
        if (!alive) return;
        actions.current.update({ signedIn: false, savedScores: null, rankTier: "" });
      }
    })();
    return () => {
      alive = false;
    };
  }, [hydrated]);

  return null;
}

function Flow() {
  const { hydrated, frame, frameId } = useOnboarding();
  if (!hydrated) return <div className="app-bg h-app" />;

  let screen = <WelcomeScreen />;
  if (frame.step === "signup") screen = <SignupScreen />;
  else if (frame.step === "login") screen = <LoginScreen />;
  else if (frame.step === "forgot") screen = <ForgotScreen />;
  else if (frame.step === "discovery") screen = <DiscoveryScreen />;
  else if (frame.step === "gender") screen = <GenderScreen />;
  else if (frame.step === "grade") screen = <GradeScreen />;
  else if (frame.step === "demographics") screen = <DemographicsScreen />;
  else if (frame.step === "dream") screen = <DreamScreen />;
  else if (frame.step === "major") screen = <MajorScreen />;
  else if (frame.step === "classes") screen = <ClassesScreen />;
  else if (frame.step === "ap-courses") screen = <APCoursesScreen />;
  else if (frame.step === "scores") screen = <ScoresScreen />;
  else if (frame.step === "recommendations") screen = <RecommendationsScreen />;
  else if (frame.step === "activities") screen = <ActivitiesScreen />;
  else if (frame.step === "activity-lines") screen = <ActivityLinesScreen category={frame.category} />;
  else if (frame.step === "activity-detail") screen = <ActivityDetailScreen category={frame.category} index={frame.index} />;
  else if (frame.step === "improvement") screen = <ImprovementScreen />;
  else if (frame.step === "finale") screen = <FinaleScreen />;
  else if (frame.step === "app") screen = <SiteScreen />;

  return (
    <div key={frameId} className="screen-in h-app">
      {screen}
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState<PublicPage | null>(() => publicPageFromPath(window.location.pathname));

  useEffect(() => {
    const sync = () => setPage(publicPageFromPath(window.location.pathname));
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  useEffect(() => {
    if (!page) armReminders();
  }, [page]);

  useTilt();

  let content = (
    <OnboardingProvider>
      <QuestySplash />
      <AccountRestore />
      <Flow />
      <Paywall />
      <CheckoutReturn />
    </OnboardingProvider>
  );
  if (page === "privacy") content = <PrivacyPage />;
  else if (page === "support") content = <SupportPage />;
  else if (page === "terms") content = <TermsPage />;

  return (
    <div className="app-bg min-h-dvh">
      <Backdrop />
      <div className="relative z-[1]">{content}</div>
    </div>
  );
}
