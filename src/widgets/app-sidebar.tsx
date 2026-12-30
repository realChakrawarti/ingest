"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Clock8,
  History,
  HomeIcon,
  LayoutDashboard,
  Lock,
  PinIcon,
} from "lucide-react";

import { useLiveQuery } from "dexie-react-hooks";

import { useAuth } from "~/features/auth/context-provider";

import { AppIcons } from "~/shared/icons";
import { indexedDB } from "~/shared/lib/api/dexie";
import { Button } from "~/shared/ui/button";
import { Separator } from "~/shared/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
  useSidebar,
} from "~/shared/ui/sidebar";
import { cn } from "~/shared/utils/tailwind-merge";

import { useAdminSession } from "~/views/admin/use-admin-session";

import Feedback from "./feedback";
import ThemeToggle from "./theme-toggle";
import UserGroup from "./user-group";
import { UserSettings } from "./user-settings";

export default function AppSidebar() {
  return (
    <Sidebar className="border-r">
      <SidebarContent>
        <UserGroup />
        <AdminGroup />
        <Separator />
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
  const pinnedFeeds =
    useLiveQuery(() => indexedDB["favorites"].toArray(), []) ?? [];

  return (
    <SidebarGroup>
      <SidebarGroupLabel className="text-sidebar-foreground gap-2 text-sm">
        <PinIcon />
        <p className="tracking-wide">Pinned Feeds</p>
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          <div className="max-h-50 min-h-auto overflow-y-auto">
            {pinnedFeeds.map((item) => (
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
    </SidebarGroup>
  );
}

function ExploreGroup() {
  const { user } = useAuth();
  const { setOpenMobile } = useSidebar();
  const existingVideos =
    useLiveQuery(() => indexedDB["watch-later"].toArray()) ?? [];

  const exploreItems = [
    {
      icon: AppIcons.feed,
      label: "Feeds",
      path: "/explore/feeds",
      shortPath: "/f/",
    },
    {
      icon: AppIcons.pick,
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
function AdminGroup() {
  const { unlocked } = useAdminSession();
  const { setOpenMobile } = useSidebar();
  const pathname = usePathname();

  // Only visible while a valid admin session exists in this tab.
  if (!unlocked) {
    return null;
  }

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
              isActive={pathname === "/admin"}
              render={
                <Link className="hover-shift" href="/admin">
                  <Button
                    variant="ghost"
                    className={cn(
                      "w-full justify-start px-2",
                      "hover:bg-primary/5 hover:text-primary/80"
                    )}
                  >
                    <Lock className="mr-2 h-4 w-4" />
                    <p className="tracking-wide">Admin</p>
                  </Button>
                </Link>
              }
            />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}