"use client";

import { ProgressProvider } from "@bprogress/next/app";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { NuqsAdapter } from "nuqs/adapters/next/app";

import AuthContextProvider from "~/features/auth/context-provider";

import ThemeAccent from "~/shared/theme/theme-accent";
import { SidebarProvider } from "~/shared/ui/sidebar";

export default function Providers({
  children,
}: React.ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider
      attribute={["data-theme", "class"]}
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
    >
      <NuqsAdapter>
        <ThemeAccent />
        <AuthContextProvider>
          <ProgressProvider
            startPosition={0.3}
            height="4px"
            color="var(--theme-accent)"
            options={{ showSpinner: false }}
            shallowRouting
          >
            <SidebarProvider>
              <div className="flex min-h-screen grow">{children}</div>
            </SidebarProvider>
          </ProgressProvider>
        </AuthContextProvider>
      </NuqsAdapter>
    </NextThemesProvider>
  );
}