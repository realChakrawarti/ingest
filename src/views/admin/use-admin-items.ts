"use client";

import { useMemo } from "react";

import useSWR from "swr";

import type { AdminItem } from "./types";
import { adminFetch } from "./admin-fetch";

import { toast } from "~/shared/ui/toast-manager";

export type AdminItemsStatus = "loading" | "ready" | "error";

export type AdminItemUpdatePatch = {
  title: string;
  description: string;
  isPublic: boolean;
};

async function fetchAdminItems(): Promise<AdminItem[]> {
  const res = await adminFetch<AdminItem[]>("/admin/items");
  if (res.status === 401) {
    // adminFetch already dropped the session; the page renders the gate.
    return [];
  }
  if (!res.ok || !res.body?.data) {
    throw new Error(res.body?.message ?? "Failed to load admin items.");
  }
  return res.body.data;
}

/** Cohesive data logic for the admin console: fetch, status, refresh, mutations. */
export function useAdminItems() {
  const {
    data,
    error,
    isLoading,
    isValidating,
    mutate,
  } = useSWR("/admin/items", fetchAdminItems, {
    revalidateOnFocus: false,
    shouldRetryOnError: false,
  });

  const items = useMemo(() => data ?? [], [data]);
  const status: AdminItemsStatus = isLoading
    ? "loading"
    : error
      ? "error"
      : "ready";
  const isBusy = isLoading || isValidating;

  const refresh = async () => {
    try {
      await mutate();
    } catch {
      toast("Refresh failed. Please try again.");
    }
  };

  const applyUpdate = (
    id: string,
    type: AdminItem["type"],
    patch: AdminItemUpdatePatch
  ) => {
    mutate(
      (current) =>
        current?.map((item) =>
          item.id === id && item.type === type
            ? {
                ...item,
                ...patch,
                updatedAt: new Date().toISOString(),
              }
            : item
        ),
      { revalidate: false }
    );
  };

  const applyDelete = (id: string, type: AdminItem["type"]) => {
    mutate(
      (current) =>
        current?.filter(
          (item) => !(item.id === id && item.type === type)
        ),
      { revalidate: false }
    );
  };

  return {
    applyDelete,
    applyUpdate,
    isBusy,
    items,
    refresh,
    status,
  } as const;
}
