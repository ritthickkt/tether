import { create } from 'zustand';

import type { DbMatch, DbMessage, DbProfile, Role } from '../lib/api';

export type OnboardingRole = 'graduate' | 'startup';

export const roleToDbRole = (role: OnboardingRole): Role =>
  role === 'startup' ? 'Founder' : 'Graduate';

type OnboardingDraft = {
  role: OnboardingRole | null;
  email: string;
  password: string;
  name: string;
  title: string;
  bio: string;
  photoUri: string | null;
};

type MatchWithProfile = DbMatch & { profile: DbProfile };

type AppState = {
  onboarding: OnboardingDraft;
  setOnboardingRole: (role: OnboardingRole) => void;
  setOnboardingFields: (
    fields: Partial<
      Pick<OnboardingDraft, 'email' | 'password' | 'name' | 'title' | 'bio' | 'photoUri'>
    >,
  ) => void;
  resetOnboarding: () => void;

  myProfile: DbProfile | null;
  setMyProfile: (profile: DbProfile | null) => void;

  queue: DbProfile[];
  setQueue: (queue: DbProfile[]) => void;
  removeFromQueue: (profileId: string) => void;

  maxDistanceMiles: number | null;
  setMaxDistanceMiles: (miles: number | null) => void;

  matches: MatchWithProfile[];
  setMatches: (matches: MatchWithProfile[]) => void;

  messagesByMatchId: Record<string, DbMessage[]>;
  setMessages: (matchId: string, messages: DbMessage[]) => void;
  appendMessage: (matchId: string, message: DbMessage) => void;
};

const emptyOnboarding: OnboardingDraft = {
  role: null,
  email: '',
  password: '',
  name: '',
  title: '',
  bio: '',
  photoUri: null,
};

export const useAppStore = create<AppState>((set) => ({
  onboarding: emptyOnboarding,
  setOnboardingRole: (role) => set((s) => ({ onboarding: { ...s.onboarding, role } })),
  setOnboardingFields: (fields) => set((s) => ({ onboarding: { ...s.onboarding, ...fields } })),
  resetOnboarding: () => set({ onboarding: emptyOnboarding }),

  myProfile: null,
  setMyProfile: (profile) => set({ myProfile: profile }),

  queue: [],
  setQueue: (queue) => set({ queue }),
  removeFromQueue: (profileId) =>
    set((s) => ({ queue: s.queue.filter((p) => p.id !== profileId) })),

  maxDistanceMiles: 50,
  setMaxDistanceMiles: (miles) => set({ maxDistanceMiles: miles }),

  matches: [],
  setMatches: (matches) => set({ matches }),

  messagesByMatchId: {},
  setMessages: (matchId, messages) =>
    set((s) => ({ messagesByMatchId: { ...s.messagesByMatchId, [matchId]: messages } })),
  appendMessage: (matchId, message) =>
    set((s) => ({
      messagesByMatchId: {
        ...s.messagesByMatchId,
        [matchId]: [...(s.messagesByMatchId[matchId] ?? []), message],
      },
    })),
}));
