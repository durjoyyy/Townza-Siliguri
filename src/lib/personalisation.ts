"use client";

import { useSyncExternalStore } from "react";

export type ItemType = "place" | "event" | "news" | "offer";
export type ItemRef = { type: ItemType; id: string; slug: string };
export type RecentItem = ItemRef & { viewedAt: string };
export type PersonalData = {
  interests: string[];
  area: string;
  onboardingDone: boolean;
  saved: ItemRef[];
  recent: RecentItem[];
  searches: string[];
  error?: string;
};

const key = "townza-personalisation-v1";
const empty: PersonalData = { interests: [], area: "", onboardingDone: false, saved: [], recent: [], searches: [] };
let snapshot = empty;
let loaded = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach(listener => listener());
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
const isRef = (value: unknown): value is ItemRef => isRecord(value) &&
  ["place", "event", "news", "offer"].includes(String(value.type)) &&
  typeof value.id === "string" && typeof value.slug === "string";

function read() {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return empty;
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data) || data.version !== 1) throw new Error("Invalid personalisation data");
    return {
      interests: Array.isArray(data.interests) ? data.interests.filter((x): x is string => typeof x === "string") : [],
      area: typeof data.area === "string" ? data.area : "",
      onboardingDone: data.onboardingDone === true,
      saved: Array.isArray(data.saved) ? data.saved.filter(isRef) : [],
      recent: Array.isArray(data.recent) ? data.recent.filter((x): x is RecentItem => isRef(x) && typeof (x as RecentItem).viewedAt === "string").slice(0, 10) : [],
      searches: Array.isArray(data.searches) ? data.searches.filter((x): x is string => typeof x === "string").slice(0, 8) : [],
    };
  } catch (error) {
    console.error("Could not read Townza personalisation", error);
    return { ...empty, error: "Could not read your saved preferences. You can reset them in My Townza." };
  }
}

function getSnapshot() {
  if (!loaded) {
    snapshot = read();
    loaded = true;
  }
  return snapshot;
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

function onStorage(event: StorageEvent) {
  if (event.key === key || event.key === null) {
    snapshot = read();
    loaded = true;
    notify();
  }
}

export function usePersonalisation() {
  return useSyncExternalStore(subscribe, getSnapshot, () => empty);
}

function update(change: (data: PersonalData) => PersonalData) {
  const next = { ...change(getSnapshot()), error: undefined };
  try {
    window.localStorage.setItem(key, JSON.stringify({ ...next, version: 1 }));
    snapshot = next;
    notify();
    return true;
  } catch (error) {
    console.error("Could not save Townza personalisation", error);
    snapshot = { ...getSnapshot(), error: "Unable to save on this device. Check your browser storage settings." };
    notify();
    return false;
  }
}

export const sameItem = (a: ItemRef, b: ItemRef) => a.type === b.type && a.id === b.id;
export const setPreferences = (interests: string[], area: string) => update(data => ({ ...data, interests, area, onboardingDone: true }));
export const skipPreferences = () => update(data => ({ ...data, onboardingDone: true }));
export const toggleSaved = ({ type, id, slug }: ItemRef) => update(data => ({
  ...data, saved: data.saved.some(entry => sameItem(entry, { type, id, slug })) ? data.saved.filter(entry => !sameItem(entry, { type, id, slug })) : [...data.saved, { type, id, slug }],
}));
export const clearSaved = () => update(data => ({ ...data, saved: [] }));
export const addRecentlyViewed = (item: ItemRef) => {
  const first = getSnapshot().recent[0];
  if (first && sameItem(first, item) && Date.now() - Date.parse(first.viewedAt) < 1000) return;
  update(data => ({ ...data, recent: [{ ...item, viewedAt: new Date().toISOString() }, ...data.recent.filter(entry => !sameItem(entry, item))].slice(0, 10) }));
};
export const clearRecentlyViewed = () => update(data => ({ ...data, recent: [] }));
export const addSearch = (query: string) => {
  const term = query.trim().slice(0, 150);
  if (term) update(data => ({ ...data, searches: [term, ...data.searches.filter(item => item.toLowerCase() !== term.toLowerCase())].slice(0, 8) }));
};
export const clearSearches = () => update(data => ({ ...data, searches: [] }));
export const clearAllPersonalData = () => update(() => empty);
