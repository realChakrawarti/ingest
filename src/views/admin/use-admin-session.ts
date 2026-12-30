"use client";

import { useSyncExternalStore } from "react";

/**
 * Admin "session" = the authorization code kept in sessionStorage.
 * sessionStorage dies with the tab, which is exactly the desired lifetime.
 * The server re-validates the code on every /api/admin/* request.
 */

export const ADMIN_CODE_KEY = "ingest.admin.code";

export function getAdminCode(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  return window.sessionStorage.getItem(ADMIN_CODE_KEY);
}

const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

export function unlockAdmin(code: string) {
  window.sessionStorage.setItem(ADMIN_CODE_KEY, code);
  notify();
}

export function lockAdmin() {
  window.sessionStorage.removeItem(ADMIN_CODE_KEY);
  notify();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

const serverSnapshot = () => null;

export function useAdminSession() {
  const code = useSyncExternalStore(
    subscribe,
    () => window.sessionStorage.getItem(ADMIN_CODE_KEY),
    serverSnapshot
  );

  return {
    code,
    lock: lockAdmin,
    unlock: unlockAdmin,
    unlocked: Boolean(code),
  };
}
