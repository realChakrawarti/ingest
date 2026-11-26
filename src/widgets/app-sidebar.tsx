"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Archive,
  BookOpen,
  ChevronRight,
  Clock8,
  CopyIcon,
  HeartIcon,
  History,
  HomeIcon,
  LayoutDashboard,
  LogOutIcon,
  PlusIcon,
} from "lucide-react";

import { useLiveQuery } from "dexie-react-hooks";
import useSWR from "swr";
import useSWRMutation from "swr/mutation";

import { useAuth } from "~/features/auth/context-provider";

import { useLocalUserSettings } from "~/shared/hooks/use-local-user-settings";
import { indexedDB } from "~/shared/lib/api/dexie";
import fetchApi from "~/shared/lib/api/fetch";
import { Button } from "~/shared/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "~/shared/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/shared/ui/dropdown-menu";
import { Separator } from "~/shared/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
  useSidebar,
} from "~/shared/ui/sidebar";
import { toast } from "~/shared/ui/toast";
import { Tooltip, TooltipContent, TooltipTrigger } from "~/shared/ui/tooltip";
import { cn } from "~/shared/utils/tailwind-merge";

import Feedback from "./feedback";
import Spinner from "./spinner";
import ThemeToggle from "./theme-toggle";
import { initialUserSettings, UserSettings } from "./user-settings";

export default function AppSidebar() {
  return (
    <Sidebar className="border-r">
      <SidebarContent>
        <UserGroup />
        <ExploreGroup />
        <Separator />
        <LocalGroup />
      </SidebarContent>
      <SidebarFooter className="px-0">
        <div className="px-2">
          <ThemeToggle />
          <UserSettings />
          <Feedback />
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

function LocalGroup() {
  const { setOpenMobile } = useSidebar();
  const favoriteFeeds =
    useLiveQuery(() => indexedDB["favorites"].toArray(), []) ?? [];

  return (
    <Collapsible defaultOpen className="group/collapsible">
      <SidebarGroup>
        <SidebarGroupLabel
          className={cn("group/label text-sm", "w-full justify-start px-2")}
          render={
            <CollapsibleTrigger
              className={cn(
                "data-panel-open:bg-primary/20 dark:data-panel-open:text-white [&[data-panel-open]>svg]:rotate-90"
              )}
            >
              <div className="flex items-center gap-2 text-[#18181B] dark:text-white">
                <HeartIcon className="mr-2 h-4 w-4" />
                <p className="tracking-wide">Favorite Feeds</p>
              </div>
              <ChevronRight className="ml-auto transition-transform" />
            </CollapsibleTrigger>
          }
        />
        <CollapsibleContent>
          <SidebarGroupContent>
            <SidebarMenu>
              <div className="max-h-50 min-h-auto overflow-y-auto">
                {favoriteFeeds.map((item) => (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuSub>
                      <SidebarMenuSubItem>
                        <SidebarMenuButton
                          onClick={() => setOpenMobile(false)}
                          className={cn(
                            "px-0",
                            "data-active:bg-primary/20 dark:data-active:text-white",
                            "data-open:hover:bg-transparent",
                            "hover:bg-transparent"
                          )}
                          render={
                            <Link href={`/f/${item.id}`}>
                              <Button
                                variant="ghost"
                                className={cn(
                                  "w-full justify-start px-2",
                                  "hover:bg-primary/5 hover:text-primary/80"
                                )}
                              >
                                <p className="tracking-wide">{item.title}</p>
                              </Button>
                            </Link>
                          }
                        />
                      </SidebarMenuSubItem>
                    </SidebarMenuSub>
                  </SidebarMenuItem>
                ))}
              </div>
            </SidebarMenu>
          </SidebarGroupContent>
        </CollapsibleContent>
      </SidebarGroup>
    </Collapsible>
  );
}

import { AvatarFallback, AvatarImage, Avatar } from "~/shared/ui/avatar";

import AuthButton from "./auth-buttons";

function UserGroup() {
  const { user, logout } = useAuth();
  const { setLocalUserSettingsField } =
    useLocalUserSettings(initialUserSettings);

  const {
    data: userSyncId,
    isLoading: isLoadingSyncId,
    mutate: revalidateSyncId,
  } = useSWR(user ? "/users/sync" : null, (url) => fetchApi(url), {
    errorRetryCount: 0,
    revalidateOnFocus: false,
  });

  const { trigger: createSyncId, isMutating: isCreatingSyncId } =
    useSWRMutation("/users/sync", (url) => fetchApi(url, { method: "POST" }));

  useEffect(() => {
    const syncId = userSyncId?.data?.syncId;

    if (syncId) {
      setLocalUserSettingsField("syncId", syncId);
    }
  }, [userSyncId, setLocalUserSettingsField]);

  async function handleCreateSyncId() {
    const result = await createSyncId();

    if (result?.success) {
      const syncIdResponse = await revalidateSyncId();
      const syncId = syncIdResponse?.data?.syncId;

      if (syncId) {
        setLocalUserSettingsField("syncId", syncId);
      }

      toast("Created Sync ID successfully.");
    }
  }

  async function handleCopySyncId(syncId: string) {
    try {
      await navigator.clipboard.writeText(syncId);
      toast("Sync ID copied to your clipboard.");
    } catch {
      toast("Unable to access clipboard. Please copy manually.");
    }
  }

  return (
    <>
      <SidebarHeader className="h-14 justify-center border-b px-4">
        {user ? (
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
                {isLoadingSyncId ? (
                  <DropdownMenuItem disabled>
                    Checking Sync ID...
                  </DropdownMenuItem>
                ) : userSyncId?.data?.syncId ? (
                  <div className="flex items-center gap-1">
                    <DropdownMenuItem
                      disabled
                      className="min-w-0 flex-1 justify-start px-2 font-mono text-sm"
                    >
                      <span className="truncate">{userSyncId.data.syncId}</span>
                    </DropdownMenuItem>
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <DropdownMenuItem
                            aria-label="Copy Sync ID"
                            className="hover:bg-accent hover:text-accent-foreground size-7 shrink-0 justify-center p-0"
                            onClick={() =>
                              handleCopySyncId(userSyncId.data.syncId)
                            }
                          />
                        }
                      >
                        <CopyIcon />
                      </TooltipTrigger>
                      <TooltipContent side="right">Copy Sync ID</TooltipContent>
                    </Tooltip>
                  </div>
                ) : (
                  <DropdownMenuItem
                    disabled={isCreatingSyncId}
                    onClick={handleCreateSyncId}
                  >
                    {isCreatingSyncId ? (
                      <Spinner className="size-4" />
                    ) : (
                      <PlusIcon />
                    )}
                    {isCreatingSyncId
                      ? "Creating Sync ID..."
                      : "Create Sync ID"}
                  </DropdownMenuItem>
                )}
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
        ) : (
          <AuthButton />
        )}
      </SidebarHeader>
    </>
  );
}

function ExploreGroup() {
  const { user } = useAuth();
  const { setOpenMobile } = useSidebar();
  const existingVideos =
    useLiveQuery(() => indexedDB["watch-later"].toArray()) ?? [];

  const exploreItems = [
    {
      icon: BookOpen,
      label: "Feeds",
      path: "/explore/feeds",
      shortPath: "/f/",
    },
    {
      icon: Archive,
      label: "Picks",
      path: "/explore/picks",
      shortPath: "/p/",
    },
    {
      badge: existingVideos.length,
      icon: Clock8,
      label: "Watch later",
      path: "/explore/watch-later",
      shortPath: "watch-later",
    },
    {
      icon: History,
      label: "History",
      path: "/explore/history",
      shortPath: "history",
    },
  ];

  const pathname = usePathname();

  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => setOpenMobile(false)}
              className={cn(
                "px-0",
                "data-active:bg-primary/20 dark:data-active:text-white",
                "data-open:hover:bg-transparent",
                "hover:bg-transparent"
              )}
              render={
                <Link className="hover-shift" href={"/"}>
                  <Button
                    variant="ghost"
                    className={cn(
                      "w-full justify-start px-2",
                      "hover:bg-primary/5 hover:text-primary/80"
                    )}
                  >
                    <HomeIcon className="mr-2 h-4 w-4" />
                    <p className="tracking-wide">Home</p>
                  </Button>
                </Link>
              }
            />
          </SidebarMenuItem>
          {user ? (
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={() => setOpenMobile(false)}
                className={cn(
                  "px-0",
                  "data-active:bg-primary/20 dark:data-active:text-white",
                  "data-open:hover:bg-transparent",
                  "hover:bg-transparent"
                )}
                isActive={pathname === "/dashboard"}
                render={
                  <Link className="hover-shift" href="/dashboard">
                    <Button
                      variant="ghost"
                      className={cn(
                        "w-full justify-start px-2",
                        "hover:bg-primary/5 hover:text-primary/80"
                      )}
                    >
                      <LayoutDashboard className="mr-2 h-4 w-4" />
                      <p className="tracking-wide">Dashboard</p>
                    </Button>
                  </Link>
                }
              />
            </SidebarMenuItem>
          ) : null}
          {exploreItems.map((item) => {
            const isActive =
              pathname === item.path || pathname.includes(item.shortPath);
            return (
              <SidebarMenuItem key={item.label}>
                <SidebarMenuButton
                  onClick={() => setOpenMobile(false)}
                  className={cn(
                    "px-0",
                    "data-active:bg-primary/20 dark:data-active:text-white",
                    "data-open:hover:bg-transparent",
                    "hover:bg-transparent"
                  )}
                  isActive={isActive}
                  render={
                    <Link className="hover-shift" href={item.path}>
                      <Button
                        variant="ghost"
                        className={cn(
                          "w-full justify-start px-2",
                          "hover:bg-primary/5 hover:text-primary/80"
                        )}
                      >
                        <item.icon className="mr-2 h-4 w-4" />
                        <p className="tracking-wide">{item.label}</p>
                      </Button>
                    </Link>
                  }
                />
                {item.badge ? (
                  <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>
                ) : null}
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}