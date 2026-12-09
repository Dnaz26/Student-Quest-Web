import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { t as translate } from "./i18n";
import { readPhotoFrame } from "@/lib/photoFrame";
import {
  blankDetail,
  emptyClasses,
  frameKey,
  initialProfile,
  isLocale,
  progressFor,
  type ActivityDetail,
  type Frame,
  type Locale,
  type Profile,
} from "./types";

import { recomputeScores, withScoringEvidence } from "@/lib/scoring";
import { tierFor } from "@/lib/rank";

function normalizeScores(profile: Profile): Profile {
  const savedScores = recomputeScores(profile);
  return { ...profile, savedScores, rankTier: tierFor(savedScores.overall).name };
}

const STORAGE_KEY = "sq-onboarding-v1";

type Saved = {
  locale: Locale;
  stack: Frame[];
  profile: Profile;
};

type Store = {
  hydrated: boolean;
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (text: string) => string;
  frame: Frame;
  frameId: string;
  progress: number | null;
  profile: Profile;
  update: (patch: Partial<Profile>) => void;
  updateDetail: (key: string, detail: ActivityDetail) => void;
  push: (frame: Frame) => void;
  back: () => void;
  go: (frames: Frame[]) => void;
  reset: () => void;
};

const OnboardingContext = createContext<Store | null>(null);

function load(): Saved | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<Saved>;
    if (!data.stack?.length || !data.profile) return null;
    const classes = Array.isArray(data.profile.classes) ? data.profile.classes : emptyClasses();
    return {
      locale: isLocale(data.locale) ? data.locale : "en",
      stack: data.stack,
      profile: {
        ...initialProfile,
        ...data.profile,
        photoFrame: readPhotoFrame(data.profile.photoFrame),
        password: "",
        classes,
        recs: data.profile.recs?.length ? data.profile.recs : [""],
        activities: data.profile.activities ?? {},
        details: data.profile.details ?? {},
        improvement: data.profile.improvement ?? initialProfile.improvement,
      },
    };
  } catch {
    return null;
  }
}

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [locale, setLocale] = useState<Locale>("en");
  const [stack, setStack] = useState<Frame[]>([{ step: "welcome" }]);
  const [profile, setProfile] = useState<Profile>(initialProfile);

  useEffect(() => {
    const saved = load();
    if (saved) {
      setLocale(saved.locale);
      setStack(saved.stack);
      setProfile(normalizeScores(saved.profile));
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const payload: Saved = {
      locale,
      stack,
      profile: { ...profile, password: "" },
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [hydrated, locale, stack, profile]);

  const frame = stack[stack.length - 1] ?? { step: "welcome" as const };

  const store = useMemo<Store>(() => {
    return {
      hydrated,
      locale,
      setLocale,
      t: (text: string) => translate(locale, text),
      frame,
      frameId: frameKey(frame),
      progress: progressFor(frame),
      profile,
      update: (patch) => setProfile((current) => normalizeScores(withScoringEvidence(current, patch))),
      updateDetail: (key, detail) =>
        setProfile((current) => normalizeScores(withScoringEvidence(current, { details: { ...current.details, [key]: detail } }))),
      push: (next) => setStack((current) => [...current, next]),
      back: () => setStack((current) => (current.length > 1 ? current.slice(0, -1) : current)),
      go: (frames) => setStack(frames.length > 0 ? frames : [{ step: "welcome" }]),
      reset: () => {
        localStorage.removeItem(STORAGE_KEY);
        setLocale("en");
        setStack([{ step: "welcome" }]);
        setProfile(initialProfile);
      },
    };
  }, [hydrated, locale, frame, profile]);

  return <OnboardingContext.Provider value={store}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding() {
  const store = useContext(OnboardingContext);
  if (!store) throw new Error("useOnboarding must be used within OnboardingProvider");
  return store;
}

export { blankDetail };
