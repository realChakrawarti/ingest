"use client";

import type { KeyboardEvent } from "react";
import { useMemo, useState } from "react";

import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  Copy,
} from "lucide-react";

import { AppIcons } from "~/shared/icons";

import type { AdminItem } from "./types";

import { Badge } from "~/shared/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/shared/ui/table";
import { cn } from "~/shared/utils/tailwind-merge";

type SortKey = "userId" | "title" | "createdAt" | "updatedAt";
type SortDirection = "asc" | "desc";

// Explicit locale AND timeZone so server-rendered markup and the
// browser agree on every formatted date (hydration-safe). Dates are
// displayed in UTC; the exact ISO value is in the cell's `title`.
const dateFormatter = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
  year: "numeric",
});

function formatDate(iso: string) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}

function truncateMiddle(value: string, edge = 5) {
  if (value.length <= edge * 2 + 3) {
    return value;
  }
  return `${value.slice(0, edge)}…${value.slice(-edge)}`;
}

function SortButton({
  label,
  active,
  direction,
  onClick,
}: {
  label: string;
  active: boolean;
  direction: SortDirection;
  onClick: () => void;
}) {
  const Icon = active
    ? direction === "asc"
      ? ArrowUp
      : ArrowDown
    : ArrowUpDown;
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 font-medium transition-colors"
    >
      {label}
      <Icon className="size-3.5" />
    </button>
  );
}

type AdminTableProps = {
  items: AdminItem[];
  selectedId?: string | null;
  onSelect: (item: AdminItem) => void;
};

export default function AdminTable({
  items,
  selectedId,
  onSelect,
}: AdminTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("updatedAt");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const sortedItems = useMemo(() => {
    const factor = sortDirection === "asc" ? 1 : -1;
    return [...items].sort((a, b) => {
      if (sortKey === "createdAt" || sortKey === "updatedAt") {
        return (
          (new Date(a[sortKey]).getTime() - new Date(b[sortKey]).getTime()) *
          factor
        );
      }
      return a[sortKey].localeCompare(b[sortKey]) * factor;
    });
  }, [items, sortKey, sortDirection]);

  const toggleSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDirection((dir) => (dir === "asc" ? "desc" : "asc"));
      return;
    }
    setSortKey(key);
    setSortDirection(key === "createdAt" || key === "updatedAt" ? "desc" : "asc");
  };

  const copyUid = async (uid: string) => {
    try {
      await navigator.clipboard.writeText(uid);
      setCopiedId(uid);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard unavailable — no-op.
    }
  };

  const handleRowKeyDown = (
    event: KeyboardEvent<HTMLTableRowElement>,
    item: AdminItem
  ) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(item);
    }
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-40">
            <SortButton
              label="User"
              active={sortKey === "userId"}
              direction={sortDirection}
              onClick={() => toggleSort("userId")}
            />
          </TableHead>
          <TableHead className="w-20">Type</TableHead>
          <TableHead>
            <SortButton
              label="Title"
              active={sortKey === "title"}
              direction={sortDirection}
              onClick={() => toggleSort("title")}
            />
          </TableHead>
          <TableHead>Description</TableHead>
          <TableHead className="w-24">Status</TableHead>
          <TableHead className="w-32">
            <SortButton
              label="Created"
              active={sortKey === "createdAt"}
              direction={sortDirection}
              onClick={() => toggleSort("createdAt")}
            />
          </TableHead>
          <TableHead className="w-32">
            <SortButton
              label="Updated"
              active={sortKey === "updatedAt"}
              direction={sortDirection}
              onClick={() => toggleSort("updatedAt")}
            />
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sortedItems.map((item) => {
          const isSelected = item.id === selectedId;
          const TypeIcon = AppIcons[item.type];
          return (
            <TableRow
              key={`${item.type}-${item.id}`}
              tabIndex={0}
              aria-label={`Open ${item.type} ${item.title}`}
              data-state={isSelected ? "selected" : undefined}
              className={cn(
                "cursor-pointer focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring",
                isSelected && "bg-muted"
              )}
              onClick={() => onSelect(item)}
              onKeyDown={(event) => handleRowKeyDown(event, item)}
            >
              <TableCell>
                <div className="flex items-center gap-1.5">
                  <span
                    className="text-muted-foreground max-w-28 truncate font-mono text-xs"
                    title={item.userId}
                  >
                    {truncateMiddle(item.userId)}
                  </span>
                  <button
                    type="button"
                    aria-label="Copy user id"
                    title="Copy user id"
                    className="text-muted-foreground hover:text-foreground rounded-sm p-1 transition-colors"
                    onClick={(event) => {
                      event.stopPropagation();
                      void copyUid(item.userId);
                    }}
                  >
                    {copiedId === item.userId ? (
                      <Check className="text-primary size-3.5" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                  </button>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline" className="gap-1 font-normal capitalize">
                  <TypeIcon className="size-3" />
                  {item.type}
                </Badge>
              </TableCell>
              <TableCell>
                <span className="block max-w-56 truncate font-medium" title={item.title}>
                  {item.title}
                </span>
              </TableCell>
              <TableCell>
                <span
                  className="text-muted-foreground block max-w-72 truncate"
                  title={item.description}
                >
                  {item.description || "—"}
                </span>
              </TableCell>
              <TableCell>
                <Badge variant={item.isPublic ? "default" : "secondary"}>
                  {item.isPublic ? "Public" : "Private"}
                </Badge>
              </TableCell>
              <TableCell className="text-muted-foreground whitespace-nowrap" title={item.createdAt}>
                {formatDate(item.createdAt)}
              </TableCell>
              <TableCell className="text-muted-foreground whitespace-nowrap" title={item.updatedAt}>
                {formatDate(item.updatedAt)}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
