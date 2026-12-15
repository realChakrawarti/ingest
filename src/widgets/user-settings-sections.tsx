"use client";

import { type PropsWithChildren, useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";

import type { ZUserSettings } from "~/entities/users/models";

import { videoLanguages } from "~/shared/lib/constants";
import { Button } from "~/shared/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "~/shared/ui/command";
import { Label } from "~/shared/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "~/shared/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/shared/ui/select";
import { Separator } from "~/shared/ui/separator";
import { Slider } from "~/shared/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "~/shared/ui/toggle-group";
import { cn } from "~/shared/utils/tailwind-merge";
import { getTimeDifference } from "~/shared/utils/time-diff";

import Spinner from "./spinner";

const playbackRates = [0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0];
const historyPeriods = [0, 15, 30, 60, 90];

type UserSettingsChangeHandler = (
  key: keyof ZUserSettings,
  value: ZUserSettings[keyof ZUserSettings]
) => void;

type UserSettingsSectionsProps = {
  formSettings: ZUserSettings;
  handleLocalChange: UserSettingsChangeHandler;
  isMutating: boolean;
  isSyncing: boolean;
  onApply: () => void;
  onClearHistory: () => void;
  onClearWatchLater: () => void;
  onReset: () => void;
  onSync: () => void;
  remoteUpdatedAt?: string | number;
  syncId: string;
};

export default function UserSettingsSections({
  formSettings,
  handleLocalChange,
  isMutating,
  isSyncing,
  onApply,
  onClearHistory,
  onClearWatchLater,
  onReset,
  onSync,
  remoteUpdatedAt,
  syncId,
}: UserSettingsSectionsProps) {
  return (
    <div className="flex flex-col gap-3">
      <SyncSettings
        isMutating={isMutating}
        isSyncing={isSyncing}
        onSync={onSync}
        remoteUpdatedAt={remoteUpdatedAt}
        syncId={syncId}
      />
      <Separator orientation="horizontal" />
      <PlaybackSettings
        formSettings={formSettings}
        handleLocalChange={handleLocalChange}
      />
      <HistorySettings
        formSettings={formSettings}
        handleLocalChange={handleLocalChange}
      />
      <ThumbnailSettings
        formSettings={formSettings}
        handleLocalChange={handleLocalChange}
      />
      <Separator orientation="horizontal" />
      <ClearDataSettings
        onClearHistory={onClearHistory}
        onClearWatchLater={onClearWatchLater}
      />
      <Separator orientation="horizontal" />
      <SettingsActions
        isMutating={isMutating}
        onApply={onApply}
        onReset={onReset}
      />
    </div>
  );
}

function FormElementContainer({ children }: PropsWithChildren) {
  return (
    <div className="grid grid-cols-1 items-center justify-items-start gap-2 md:grid-cols-[140px_1fr]">
      {children}
    </div>
  );
}

type SyncSettingsProps = {
  isMutating: boolean;
  isSyncing: boolean;
  onSync: () => void;
  remoteUpdatedAt?: string | number;
  syncId: string;
};

function SyncSettings({
  isMutating,
  isSyncing,
  onSync,
  remoteUpdatedAt,
  syncId,
}: SyncSettingsProps) {
  return (
    <FormElementContainer>
      <Label className="text-primary" htmlFor="sync-id">
        Sync ID
      </Label>
      <div className="w-full space-y-1 text-sm">
        {syncId ? (
          <div className="flex items-center justify-between gap-1">
            <p>{syncId}</p>
            <Button
              className="flex items-center gap-2"
              disabled={isSyncing || isMutating}
              variant="outline"
              onClick={onSync}
            >
              {isSyncing ? (
                <>
                  Syncing...
                  <Spinner className="size-4" />
                </>
              ) : (
                "Sync"
              )}
            </Button>
          </div>
        ) : (
          <p>Login to create and setup SyncID</p>
        )}
        {remoteUpdatedAt ? (
          <p className="text-xs">
            Updated{" "}
            {getTimeDifference({
              value: remoteUpdatedAt,
              nearest: false,
              suffixEnabled: true,
              limitMonth: true,
            })[1].toLowerCase()}
          </p>
        ) : null}
      </div>
    </FormElementContainer>
  );
}

type PlaybackSettingsProps = {
  formSettings: ZUserSettings;
  handleLocalChange: UserSettingsChangeHandler;
};

function PlaybackSettings({
  formSettings,
  handleLocalChange,
}: PlaybackSettingsProps) {
  return (
    <>
      <FormElementContainer>
        <Label className="text-primary" htmlFor="playback-rate">
          Playback Rate
        </Label>
        <ToggleGroup
          id="playback-rate"
          value={
            formSettings.playbackRate
              ? [formSettings.playbackRate.toString()]
              : []
          }
          onValueChange={(values) =>
            values[0] &&
            handleLocalChange("playbackRate", Number.parseFloat(values[0]))
          }
          className="flex items-center gap-1"
        >
          {playbackRates.map((rate) => (
            <ToggleGroupItem
              key={rate}
              className="h-6 p-1"
              value={rate.toString()}
            >
              {rate}x
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </FormElementContainer>
      <FormElementContainer>
        <Label className="text-primary" htmlFor="audio-language">
          Audio Language
        </Label>
        <VideoLanguagesCombo
          handleLocalChange={handleLocalChange}
          localUserSettings={formSettings}
        />
      </FormElementContainer>
    </>
  );
}

type HistorySettingsProps = {
  formSettings: ZUserSettings;
  handleLocalChange: UserSettingsChangeHandler;
};

function HistorySettings({
  formSettings,
  handleLocalChange,
}: HistorySettingsProps) {
  return (
    <FormElementContainer>
      <Label className="text-primary" htmlFor="history-days">
        Keep History
      </Label>
      <Select
        value={formSettings.historyDays?.toString()}
        items={historyPeriods.map((period) => ({
          value: period.toString(),
          label: period !== 0 ? `${period} days` : "Never",
        }))}
        onValueChange={(value) =>
          value !== null && handleLocalChange("historyDays", value)
        }
      >
        <SelectTrigger id="history-days" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {historyPeriods.map((period) => (
            <SelectItem key={period} value={period.toString()}>
              {period !== 0 ? `${period} days` : "Never"}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FormElementContainer>
  );
}

type ThumbnailSettingsProps = {
  formSettings: ZUserSettings;
  handleLocalChange: UserSettingsChangeHandler;
};

function ThumbnailSettings({
  formSettings,
  handleLocalChange,
}: ThumbnailSettingsProps) {
  return (
    <>
      <FormElementContainer>
        <Label className="text-primary" htmlFor="watched-percentage">
          Mark as Watched ({formSettings.watchedPercentage}%)
        </Label>
        <Slider
          showThumb
          onValueChange={(value) =>
            handleLocalChange("watchedPercentage", value[0])
          }
          id="watched-percentage"
          value={[formSettings.watchedPercentage]}
          min={80}
          max={98}
          step={2}
        />
      </FormElementContainer>
      <FormElementContainer>
        <Label className="text-primary" htmlFor="thumbnail-grayscale">
          Thumbnail Grayscale ({formSettings.thumbnailGrayscale}%)
        </Label>
        <Slider
          showThumb
          onValueChange={(value) =>
            handleLocalChange("thumbnailGrayscale", value[0])
          }
          id="thumbnail-grayscale"
          value={[formSettings.thumbnailGrayscale]}
          min={0}
          max={100}
          step={10}
        />
      </FormElementContainer>
    </>
  );
}

type ClearDataSettingsProps = {
  onClearHistory: () => void;
  onClearWatchLater: () => void;
};

function ClearDataSettings({
  onClearHistory,
  onClearWatchLater,
}: ClearDataSettingsProps) {
  return (
    <>
      <FormElementContainer>
        <Label htmlFor="clear-watch-later" className="text-primary">
          Clear all Watch later
        </Label>
        <Button
          className="w-full"
          variant="outline"
          id="clear-watch-later"
          onClick={onClearWatchLater}
        >
          Clear
        </Button>
      </FormElementContainer>
      <FormElementContainer>
        <Label htmlFor="clear-history" className="text-primary">
          Clear history records
        </Label>
        <Button
          className="w-full"
          variant="outline"
          id="clear-history"
          onClick={onClearHistory}
        >
          Clear
        </Button>
      </FormElementContainer>
    </>
  );
}

type SettingsActionsProps = {
  isMutating: boolean;
  onApply: () => void;
  onReset: () => void;
};

function SettingsActions({
  isMutating,
  onApply,
  onReset,
}: SettingsActionsProps) {
  return (
    <div className="grid grid-cols-[1fr_1fr] items-center justify-start gap-2">
      <Button onClick={onReset}>Reset</Button>
      <Button disabled={isMutating} onClick={onApply}>
        {isMutating ? (
          <>
            <Spinner className="size-4" />
            Applying...
          </>
        ) : (
          "Apply"
        )}
      </Button>
    </div>
  );
}

export function VideoLanguagesCombo({
  localUserSettings,
  handleLocalChange,
}: {
  localUserSettings: ZUserSettings;
  handleLocalChange: UserSettingsChangeHandler;
}) {
  const [open, setOpen] = useState(false);

  const localLanguage = localUserSettings.videoLanguage;

  return (
    <div className="w-full">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={open}
              className="w-full justify-between"
            >
              {localLanguage
                ? videoLanguages.find(
                    (language) => language.value === localLanguage
                  )?.label
                : "Default"}
              <ChevronsUpDown className="opacity-50" />
            </Button>
          }
        />
        <PopoverContent className="w-full p-0">
          <Command className="w-full">
            <CommandInput placeholder="Search language..." className="h-9" />
            <CommandList>
              <CommandEmpty>No such language found.</CommandEmpty>
              <CommandGroup>
                {videoLanguages.map((language) => (
                  <CommandItem
                    key={language.value}
                    value={language.value}
                    onSelect={(currentValue) => {
                      if (currentValue === localLanguage) {
                        handleLocalChange("videoLanguage", "");
                      } else {
                        handleLocalChange("videoLanguage", currentValue);
                      }

                      setOpen(false);
                    }}
                  >
                    {language.label}
                    <Check
                      className={cn(
                        "ml-auto",
                        localLanguage === language.value
                          ? "opacity-100"
                          : "opacity-0"
                      )}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}