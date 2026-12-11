"use client";

import type { User } from "firebase/auth";

import { useEffect } from "react";
import { CopyIcon, LogOutIcon, PlusIcon } from "lucide-react";

import useSWR from "swr";
import useSWRMutation from "swr/mutation";

import { useAuth } from "~/features/auth/context-provider";

import { useLocalUserSettings } from "~/shared/hooks/use-local-user-settings";
import fetchApi from "~/shared/lib/api/fetch";
import { Avatar, AvatarFallback, AvatarImage } from "~/shared/ui/avatar";
import { Button } from "~/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/shared/ui/dropdown-menu";
import { SidebarHeader } from "~/shared/ui/sidebar";
import { toast } from "~/shared/ui/toast-manager";
import { Tooltip, TooltipContent, TooltipTrigger } from "~/shared/ui/tooltip";

import AuthButton from "./auth-buttons";
import { initialUserSettings } from "./initial-user-settings";
import Spinner from "./spinner";

export default function UserGroup() {
  const { user, logout } = useAuth();

  return (
    <SidebarHeader className="h-14 justify-center border-b px-4">
      {user ? <UserMenu logout={logout} user={user} /> : <AuthButton />}
    </SidebarHeader>
  );
}

type UserMenuProps = {
  logout: () => Promise<void>;
  user: User;
};

function UserMenu({ logout, user }: UserMenuProps) {
  const {
    copySyncId,
    createSyncId,
    isCreatingSyncId,
    isLoadingSyncId,
    syncId,
  } = useUserSyncId();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="rounded-md"
            aria-label="Open user menu"
          />
        }
      >
        <Avatar className="size-9 rounded-md">
          <AvatarImage
            src={
              user.photoURL ||
              `https://ui-avatars.com/api/?name=${user.displayName}&background=random&size=96`
            }
            alt={user.displayName || "User avatar"}
          />
          <AvatarFallback className="rounded-md">
            {user.displayName || "User"}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="truncate font-medium">
            {user.displayName || "User"}
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <SyncIdMenuItems
            copySyncId={copySyncId}
            createSyncId={createSyncId}
            isCreatingSyncId={isCreatingSyncId}
            isLoadingSyncId={isLoadingSyncId}
            syncId={syncId}
          />
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={logout}>
            <LogOutIcon />
            Logout
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

type SyncIdMenuItemsProps = {
  copySyncId: (syncId: string) => void;
  createSyncId: () => void;
  isCreatingSyncId: boolean;
  isLoadingSyncId: boolean;
  syncId?: string;
};

function SyncIdMenuItems({
  copySyncId,
  createSyncId,
  isCreatingSyncId,
  isLoadingSyncId,
  syncId,
}: SyncIdMenuItemsProps) {
  if (isLoadingSyncId) {
    return <DropdownMenuItem disabled>Checking Sync ID...</DropdownMenuItem>;
  }

  if (syncId) {
    return (
      <div className="flex items-center gap-1">
        <DropdownMenuItem
          disabled
          className="min-w-0 flex-1 justify-start px-2 font-mono text-sm"
        >
          <span className="truncate">{syncId}</span>
        </DropdownMenuItem>
        <Tooltip>
          <TooltipTrigger
            render={
              <DropdownMenuItem
                aria-label="Copy Sync ID"
                className="hover:bg-accent hover:text-accent-foreground size-7 shrink-0 justify-center p-0"
                onClick={() => copySyncId(syncId)}
              />
            }
          >
            <CopyIcon />
          </TooltipTrigger>
          <TooltipContent side="right">Copy Sync ID</TooltipContent>
        </Tooltip>
      </div>
    );
  }

  return (
    <DropdownMenuItem disabled={isCreatingSyncId} onClick={createSyncId}>
      {isCreatingSyncId ? <Spinner className="size-4" /> : <PlusIcon />}
      {isCreatingSyncId ? "Creating Sync ID..." : "Create Sync ID"}
    </DropdownMenuItem>
  );
}

function useUserSyncId() {
  const { setLocalUserSettingsField } =
    useLocalUserSettings(initialUserSettings);

  const {
    data: userSyncId,
    isLoading: isLoadingSyncId,
    mutate: revalidateSyncId,
  } = useSWR("/users/sync", (url) => fetchApi(url), {
    errorRetryCount: 0,
    revalidateOnFocus: false,
  });

  const { trigger: createSyncIdRequest, isMutating: isCreatingSyncId } =
    useSWRMutation("/users/sync", (url) => fetchApi(url, { method: "POST" }));

  useEffect(() => {
    const syncId = userSyncId?.data?.syncId;

    if (syncId) {
      setLocalUserSettingsField("syncId", syncId);
    }
  }, [userSyncId, setLocalUserSettingsField]);

  async function createSyncId() {
    const result = await createSyncIdRequest();

    if (result?.success) {
      const syncIdResponse = await revalidateSyncId();
      const syncId = syncIdResponse?.data?.syncId;

      if (syncId) {
        setLocalUserSettingsField("syncId", syncId);
      }

      toast("Created Sync ID successfully.");
    }
  }

  async function copySyncId(syncId: string) {
    try {
      await navigator.clipboard.writeText(syncId);
      toast("Sync ID copied to your clipboard.");
    } catch {
      toast("Unable to access clipboard. Please copy manually.");
    }
  }

  return {
    copySyncId,
    createSyncId,
    isCreatingSyncId,
    isLoadingSyncId,
    syncId: userSyncId?.data?.syncId,
  };
}