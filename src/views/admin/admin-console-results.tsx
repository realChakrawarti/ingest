"use client";

import type { ReactNode } from "react";

import { AlertCircle, Inbox, RefreshCw, SearchX } from "lucide-react";

import type { AdminItem } from "./types";
import type { AdminItemsStatus } from "./use-admin-items";
import AdminTable from "./admin-table";

import { Button } from "~/shared/ui/button";
import { Skeleton } from "~/shared/ui/skeleton";

function ConsoleFeedback({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-md border border-dashed p-10 text-center">
      {children}
    </div>
  );
}

function ConsoleLoadingState() {
  return (
    <div
      className="flex flex-col gap-2"
      aria-busy="true"
      aria-label="Loading items"
    >
      {Array.from({ length: 8 }).map((_, index) => (
        <Skeleton key={index} className="h-10 w-full" />
      ))}
    </div>
  );
}

function ConsoleErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <ConsoleFeedback>
      <AlertCircle className="text-destructive size-6" />
      <p className="text-sm font-medium">Unable to load feeds and picks.</p>
      <Button variant="outline" size="sm" onClick={onRetry}>
        <RefreshCw className="size-4" />
        Retry
      </Button>
    </ConsoleFeedback>
  );
}

function ConsoleEmptyState() {
  return (
    <ConsoleFeedback>
      <Inbox className="text-muted-foreground size-6" />
      <p className="text-sm font-medium">No feeds or picks found.</p>
    </ConsoleFeedback>
  );
}

function ConsoleNoMatchState({
  query,
  onClearQuery,
}: {
  query: string;
  onClearQuery: () => void;
}) {
  return (
    <ConsoleFeedback>
      <SearchX className="text-muted-foreground size-6" />
      <p className="text-sm font-medium">
        Nothing matches{" "}
        <span className="font-mono text-xs">{query}</span>
      </p>
      <Button variant="outline" size="sm" onClick={onClearQuery}>
        Clear search
      </Button>
    </ConsoleFeedback>
  );
}

type AdminConsoleResultsProps = {
  status: AdminItemsStatus;
  itemCount: number;
  filteredItems: AdminItem[];
  query: string;
  selectedId: string | null;
  onRetry: () => void;
  onClearQuery: () => void;
  onSelect: (item: AdminItem) => void;
};

export default function AdminConsoleResults({
  status,
  itemCount,
  filteredItems,
  query,
  selectedId,
  onRetry,
  onClearQuery,
  onSelect,
}: AdminConsoleResultsProps) {
  if (status === "loading") {
    return <ConsoleLoadingState />;
  }
  if (status === "error") {
    return <ConsoleErrorState onRetry={onRetry} />;
  }
  if (itemCount === 0) {
    return <ConsoleEmptyState />;
  }
  if (filteredItems.length === 0) {
    return <ConsoleNoMatchState query={query} onClearQuery={onClearQuery} />;
  }
  return (
    <AdminTable
      items={filteredItems}
      selectedId={selectedId}
      onSelect={onSelect}
    />
  );
}
