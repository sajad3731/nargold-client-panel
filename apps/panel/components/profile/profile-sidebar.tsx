"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Gift,
  Landmark,
  Shield,
  ShieldCheck,
  User as UserIcon,
  Users,
  type LucideIcon,
} from "lucide-react";

import { cn, Skeleton } from "@nargold/uikit";

import { useProfileUser } from "./use-profile-user";
import { UserSummaryCard } from "./user-summary-card";
import { VerificationBadge } from "./verification-badge";

const NAV_ITEMS: ReadonlyArray<{
  key: string;
  title: string;
  href: string;
  icon: LucideIcon;
}> = [
  { key: "me", title: "پروفایل", href: "/profile/info", icon: UserIcon },
  { key: "banks", title: "بانک‌ها", href: "/profile/banks", icon: Landmark },
  { key: "referrals", title: "دعوت دوستان", href: "/referral", icon: Users },
  { key: "security", title: "امنیت", href: "/profile/security", icon: Shield },
  { key: "gift", title: "کد هدیه", href: "/profile/gift", icon: Gift },
  {
    key: "verifications",
    title: "احراز هویت",
    href: "/profile/verifications",
    icon: ShieldCheck,
  },
];

function getProfileBasePath(pathname: string | null | undefined): string {
  if (!pathname) return "";
  const parts = pathname.split("/");
  if (parts.length >= 2) return `/${parts.slice(2).join("/")}`;
  return pathname;
}

interface ProfileSidebarProps {
  className?: string;
}

export const ProfileSidebar = React.memo(function ProfileSidebar({
  className,
}: ProfileSidebarProps) {
  const { fullName, nationalCode, birthday, kycLabelFa, kycLabelEn, isLoading } = useProfileUser();
  const pathname = usePathname();
  const basePath = getProfileBasePath(pathname);

  return (
    <aside className={cn("flex flex-col gap-4", className)}>
      {isLoading ? (
        <Skeleton className="h-[241px] w-full rounded-2xl" />
      ) : (
        <UserSummaryCard fullName={fullName} nationalCode={nationalCode} birthday={birthday} />
      )}

      {isLoading ? (
        <Skeleton className="h-[76px] w-full rounded-2xl" />
      ) : (
        <VerificationBadge
          levelLabelFa={kycLabelFa}
          levelLabelEn={kycLabelEn}
          upgradeHref="/profile/verifications"
        />
      )}

      <nav className="flex flex-col gap-1" aria-label="پروفایل">
        {NAV_ITEMS.map(({ key, title, href, icon: Icon }) => {
          const isActive = basePath === href || basePath.startsWith(`${href}/`);
          return (
            <Link
              key={key}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              )}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{title}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
});
