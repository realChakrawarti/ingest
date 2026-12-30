"use client";

import { LogOut, RefreshCw } from "lucide-react";

import { Button } from "~/shared/ui/button";

type AdminConsoleHeaderProps = {
  isBusy: boolean;
  onRefresh: () => void;
  onExit: () => void;
};

export default function AdminConsoleHeader({
  isBusy,
  onRefresh,
  onExit,
}: AdminConsoleHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Admin</h1>
        <p className="text-muted-foreground text-sm">
          Manage feeds and picks across all users.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={isBusy}
        >
          <RefreshCw
            className={isBusy ? "size-4 animate-spin" : "size-4"}
          />
          Refresh
        </Button>
        <Button
          variant="ghost"
          size="sm"
          title="End the admin session and exit the Admin panel (this tab only)"
          aria-label="End the admin session and exit the Admin panel"
          onClick={onExit}
        >
          <LogOut className="size-4" />
          Exit
        </Button>
      </div>
    </div>
  );
}
