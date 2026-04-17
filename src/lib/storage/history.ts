import type { Challenge } from "@/lib/schema/challenge";

const STORAGE_KEY = "challengeforge-history-v1";
const MAX_ITEMS = 10;

export function readHistory(): Challenge[] {
  if (typeof window === "undefined") {
    return [];
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw) as Challenge[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveToHistory(challenge: Challenge): Challenge[] {
  const current = readHistory().filter((item) => item.meta.id !== challenge.meta.id);
  const next = [challenge, ...current].slice(0, MAX_ITEMS);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function removeFromHistory(challengeId: string): Challenge[] {
  const next = readHistory().filter((item) => item.meta.id !== challengeId);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}
