"use client";

import { useEffect, useState } from "react";
import { Settings } from "lucide-react";

import useSWRMutation from "swr/mutation";

import type { ZUserSettings } from "~/entities/users/models";

import appConfig from "~/shared/app-config";
import { useLocalUserSettings } from "~/shared/hooks/use-local-user-settings";
import { indexedDB } from "~/shared/lib/api/dexie";
import fetchApi from "~/shared/lib/api/fetch";
import { LOCAL_USER_SETTINGS } from "~/shared/lib/constants";
import { Button } from "~/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/shared/ui/dialog";
import { toast } from "~/shared/ui/toast-manager";
import { cn } from "~/shared/utils/tailwind-merge";

import { initialUserSettings } from "~/widgets/initial-user-settings";

import { OutLink } from "./out-link";
import UserSettingsSections from "./user-settings-sections";

export function UserSettings() {
  const { localUserSettings, setLocalUserSettings } =
    useLocalUserSettings(initialUserSettings);

  const {
    data: remoteUserSettings,
    trigger,
    isMutating: isSyncing,
  } = useSWRMutation(`${localUserSettings.syncId}:settings`, () =>
    fetchApi(`/users/get-sync?type=settings&syncId=${localUserSettings.syncId}`)
  );

  const { trigger: pushUserSettings, isMutating } = useSWRMutation(
    `update-${localUserSettings.syncId}:settings`,
    (_, { arg }: { arg: { settings: ZUserSettings } }) => {
      const { syncId, ...filterSettings } = arg.settings;
      return fetchApi(`/users/update-sync?type=settings&syncId=${syncId}`, {
        body: JSON.stringify(filterSettings),
        method: "PUT",
      });
    }
  );

  const [userSettings, setUserSettings] =
    useState<ZUserSettings>(initialUserSettings);

  // Load persisted settings after mount so server and first client render match.
  useEffect(() => {
    try {
      const localSettings =
        globalThis.localStorage?.getItem(LOCAL_USER_SETTINGS);

      if (localSettings) {
        setUserSettings(JSON.parse(localSettings));
      }
    } catch {
      // Ignore malformed persisted settings and keep the defaults.
    }
  }, []);

  function handleLocalChange(key: keyof ZUserSettings, value: any) {
    setUserSettings((prev) => ({ ...prev, [key]: value }));
  }

  function resetSettings() {
    setLocalUserSettings(initialUserSettings);
    toast("Global settings has been reset.");
    window.location.reload();
  }

  async function applySettings() {
    setLocalUserSettings({ ...localUserSettings, ...userSettings });

    if (!localUserSettings.syncId) {
      toast("Global settings has been updated.", {
        description: "Please wait, page will refresh automatically.",
      });
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    }

    const pushedResult = await pushUserSettings({
      settings: { ...userSettings, syncId: localUserSettings.syncId },
    });

    if (pushedResult?.success) {
      toast(
        "Settings have been pushed and are ready to synced across devices.",
        {
          description: "Please wait, page will refresh automatically.",
        }
      );
      await trigger();
    }

    setTimeout(() => {
      window.location.reload();
    }, 1500);
  }

  async function clearHistory() {
    await indexedDB["history"].clear();
    toast("Watch history has been cleared.");
  }

  async function clearWatchLater() {
    await indexedDB["watch-later"].clear();
    toast("Watch later has been cleared.");
  }

  async function handleSettingsSync() {
    const pushedResult = await pushUserSettings({
      settings: { ...userSettings, syncId: localUserSettings.syncId },
    });

    if (pushedResult?.success) {
      toast(
        "Settings have been pushed and are ready to synced across devices.",
        {
          description: "Please wait, page will refresh automatically.",
        }
      );

      const syncResult = await trigger();

      if (syncResult?.success) {
        const syncData = {
          ...localUserSettings,
          ...syncResult.data,
        };
        setUserSettings(syncData);
        setLocalUserSettings(syncData);
      }
      toast(syncResult?.message);
    }
  }

  return (
    <section>
      <Dialog>
        <DialogTrigger
          render={
            <Button
              aria-label="Open settings modal"
              variant="ghost"
              className={cn(
                "w-full justify-start px-2",
                "hover:bg-primary/5 hover:text-primary/80"
              )}
            >
              <Settings className="mr-2 h-4 w-4" />
              <p className="tracking-wide">Settings</p>
            </Button>
          }
        />
        <DialogContent>
          <DialogHeader>
            <DialogTitle>User settings</DialogTitle>
            <DialogDescription>
              Personalize your global experience
            </DialogDescription>
          </DialogHeader>
          <UserSettingsSections
            formSettings={userSettings}
            handleLocalChange={handleLocalChange}
            isMutating={isMutating}
            isSyncing={isSyncing}
            onApply={applySettings}
            onClearHistory={clearHistory}
            onClearWatchLater={clearWatchLater}
            onReset={resetSettings}
            onSync={handleSettingsSync}
            remoteUpdatedAt={remoteUserSettings?.data?.updatedAt}
            syncId={localUserSettings.syncId}
          />
          <OutLink
            href={`https://github.com/realChakrawarti/ingest/releases/tag/v${appConfig.version}`}
            target="_blank"
          >
            <p className="ttext-muted-foreground p-0.5 text-right text-xs tracking-wider">
              v{appConfig.version}
            </p>
          </OutLink>
        </DialogContent>
      </Dialog>
    </section>
  );
}

export { VideoLanguagesCombo } from "./user-settings-sections";