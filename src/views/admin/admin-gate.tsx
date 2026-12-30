"use client";

import type { FormEvent } from "react";
import { useState } from "react";

import { Loader2, Lock } from "lucide-react";

import { ADMIN_HEADER } from "~/shared/lib/admin/admin-header";

import { adminFetch } from "./admin-fetch";
import { useAdminSession } from "./use-admin-session";

import { Button } from "~/shared/ui/button";
import { Input } from "~/shared/ui/input";
import { Label } from "~/shared/ui/label";
import { cn } from "~/shared/utils/tailwind-merge";

export default function AdminGate() {
  const { unlock } = useAdminSession();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = code.trim();
    if (!trimmed || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const res = await adminFetch<Record<string, never>>("/admin/verify", {
        headers: { [ADMIN_HEADER]: trimmed },
        method: "POST",
      });

      if (res.ok) {
        unlock(trimmed);
        return;
      }
      setError(
        res.status === 429
          ? "Too many attempts. Please try again later."
          : (res.body?.message ?? "Invalid authorization code.")
      );
      setCode("");
    } catch {
      setError("Unable to verify the code. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4">
      <div className="flex w-full max-w-sm flex-col items-center gap-6 text-center">
        {/* Marker + kicker */}
        <div className="flex flex-col items-center gap-2">
          <span aria-hidden className="bg-primary h-6 w-1 rounded-full" />
          <p className="text-primary text-xs font-medium tracking-[0.25em] uppercase">
            Restricted
          </p>
        </div>

        {/* Heading */}
        <div className="flex flex-col items-center gap-2">
          <h1 className="font-hilmar text-4xl font-semibold tracking-wide lg:text-5xl">
            Admin
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Enter the authorization code to manage feeds and picks across all
            users.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex w-full flex-col gap-3">
          <div className="flex flex-col gap-1.5 text-left">
            <Label htmlFor="admin-code" className="sr-only">
              Authorization code
            </Label>
            <div className="relative">
              <Lock
                aria-hidden
                className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
              />
              <Input
                id="admin-code"
                type="password"
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                autoFocus
                placeholder="Authorization code"
                value={code}
                onChange={(event) => {
                  setCode(event.target.value);
                  setError(null);
                }}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "admin-code-error" : undefined}
                className={cn(
                  "h-11 pl-9 text-sm tracking-widest placeholder:tracking-normal",
                  error && "border-destructive focus-visible:ring-destructive/30"
                )}
              />
            </div>
            {error ? (
              <p
                id="admin-code-error"
                role="alert"
                className="text-destructive text-xs"
              >
                {error}
              </p>
            ) : null}
          </div>
          <Button
            type="submit"
            disabled={isSubmitting || !code.trim()}
            className="h-11 w-full"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Verifying…
              </>
            ) : (
              "Unlock"
            )}
          </Button>
        </form>

        {/* Footnote */}
        <p className="text-muted-foreground text-xs leading-relaxed">
          This session is valid only while this tab is open.
        </p>
      </div>
    </div>
  );
}
