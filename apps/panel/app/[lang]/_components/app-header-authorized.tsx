"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowDownToLine,
  Bell,
  ChevronLeft,
  Clock,
  Gift,
  IdCard,
  Info,
  Landmark,
  LockKeyhole,
  LogOut,
  Menu,
  MessageCircleQuestion,
  Moon,
  X,
  type LucideIcon,
} from "lucide-react";

import {
  getApiRouterTypeNOTIFICATIONListNotificationsQueryKey,
  useApiRouterTypeNOTIFICATIONListNotifications,
} from "@nargold/data";
import faPanel from "@nargold/i18n/locales/fa/panel.json";
import {
  Button,
  CustomWalletIcon,
  Sheet,
  SheetClose,
  SheetContent,
  Switch,
  useTheme,
} from "@nargold/uikit";

import { DrawerOrModal } from "@/components/drawer-or-modal";
import { FeatureBadge, FeatureButton, FeatureGate, FeatureLink } from "@/components/features";
import { useFiatDepositMethodModal } from "@/components/fiat-deposit-method";
import { useAuthStore } from "@/lib/auth";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";
import { useFeature, type FeatureKey } from "@/lib/features";
import { useKycLevelOneStatus } from "@/lib/kyc";
import { useInteractionPrefetch } from "@/lib/navigation/prefetch";

import NotifBox from "../../../components/notification/notif-box";
import { HeaderAssetsPopover } from "./header-assets/HeaderAssetsPopover";
import HeaderReferral from "./HeaderReferral";
import ProfileInfo from "./ProfileInfo";
import { ThemedImage } from "./themed-image";

interface HeaderMenuLink {
  key: string;
  title: string;
  href: string;
  icon: LucideIcon;
  /** Feature toggle gating this entry; undefined = always shown. */
  feature?: FeatureKey;
}

const PROFILE_MENU_DESKTOP_LINKS: ReadonlyArray<HeaderMenuLink> = [
  {
    key: "banks",
    title: "حساب‌های بانکی",
    href: "/profile/banks",
    icon: Landmark,
  },
  {
    key: "security",
    title: "امنیت و رمز عبور",
    href: "/profile/security",
    icon: LockKeyhole,
  },
  {
    key: "gift",
    title: "کد هدیه",
    href: "/profile/gift",
    icon: Gift,
    feature: "PROFILE_GIFT",
  },
  {
    key: "support",
    title: "پشتیبانی",
    href: "?support=true",
    icon: MessageCircleQuestion,
    feature: "SUPPORT",
  },
  // { key: "verifications", title: "احراز هویت", href: "/profile/verifications", icon: ShieldCheck },
];

const PROFILE_MENU_MOBILE_LINKS: ReadonlyArray<HeaderMenuLink> = [
  {
    key: "banks",
    title: "حساب‌های بانکی",
    href: "/profile/banks",
    icon: Landmark,
  },
  {
    key: "security",
    title: "امنیت و رمز عبور",
    href: "/profile/security",
    icon: LockKeyhole,
  },
  {
    key: "gift",
    title: "کد هدیه",
    href: "/profile/gift",
    icon: Gift,
    feature: "PROFILE_GIFT",
  },
  {
    key: "support",
    title: "پشتیبانی",
    href: "?support=true",
    icon: MessageCircleQuestion,
    feature: "SUPPORT",
  },
];

const LG_BREAKPOINT = 1024;

const AUTHORIZED_NAV_ITEMS: ReadonlyArray<{
  key: string;
  title: string;
  href: string;
  feature?: FeatureKey;
}> = [
  { key: "dashboard", title: "داشبورد", href: "/" },
  {
    key: "easy-trade",
    title: "خرید و فروش",
    href: "/trade",
    feature: "TRADE",
  },
  {
    key: "redeem-assets",
    title: "دریافت فیزیکی",
    href: "/redeem-assets",
    feature: "REDEEM",
  },
  { key: "history", title: "گزارشات", href: "/history" },
];

export function AppHeaderAuthorized() {
  const pathname = usePathname();
  const router = useRouter();
  const { open: openFiatDepositMethodModal } = useFiatDepositMethodModal();
  const { theme, setTheme } = useTheme();
  const logout = useAuthStore((s) => s.logout);
  const { status: kycStatus, resultHref: kycResultHref } = useKycLevelOneStatus();
  // While loading the entry behaves like "not verified" (the previous default);
  // the verification guard sorts out a premature click.
  const kycIsPending = kycStatus === "pending";
  const kycIsApproved = kycStatus === "approved";
  let kycHref = "/verification/level1/info";
  if (kycIsPending) kycHref = kycResultHref;
  else if (kycIsApproved) kycHref = "#";
  const kycPendingCopy = faPanel.verification.level1.pending;
  /** Status pill of the "احراز هویت" menu entry; `textClass` differs per breakpoint. */
  const kycPill = (textClass: string) => {
    if (kycIsApproved) {
      return (
        <div className={`rounded-full bg-muted px-2 py-0.5 font-medium text-success ${textClass}`}>
          تایید شده
        </div>
      );
    }
    if (kycIsPending) {
      return (
        <div className="flex items-center gap-x-1 rounded-full bg-amber-500/10 px-1.5 py-0.5">
          <Clock className="h-4 w-4 text-amber-600" />
          <div className={`font-medium text-amber-600 ${textClass}`}>{kycPendingCopy.badge}</div>
        </div>
      );
    }
    return (
      <div className="flex items-center gap-x-1 rounded-full bg-orange-100 px-1 py-0.5 dark:bg-orange-950">
        <Info className="h-4 w-4 text-orange-500" />
        <div className={`font-medium text-orange-500 ${textClass}`}>احراز نشده</div>
      </div>
    );
  };
  const [profileOpen, setProfileOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  // The bare `?support=true` href would drop the page's own query (history tab,
  // trade asset), and the back stack records the URL it leaves behind.
  const openSupport = (event: React.MouseEvent) => {
    event.preventDefault();
    const params = new URLSearchParams(window.location.search);
    params.set("support", "true");
    router.push(`${window.location.pathname}?${params.toString()}`, { scroll: false });
  };
  const [isDesktop, setIsDesktop] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const profileHoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const userUuid = useAuthStore((s) => s.user?.id) ?? getStoredUserUuid() ?? "";
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifHoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const notifRef = useRef<HTMLDivElement>(null);
  const [assetsOpen, setAssetsOpen] = useState(false);
  const assetsHoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const assetsRef = useRef<HTMLDivElement>(null);
  // Assets popover only makes sense while the wallet itself is reachable.
  const { state: walletFeature } = useFeature("WALLET");
  const isWalletVisible = walletFeature.displayType === "VISIBLE";

  const openAssetsMenu = () => {
    if (assetsHoverTimeoutRef.current) {
      clearTimeout(assetsHoverTimeoutRef.current);
    }
    setAssetsOpen(true);
  };

  const closeAssetsMenuWithDelay = () => {
    if (assetsHoverTimeoutRef.current) {
      clearTimeout(assetsHoverTimeoutRef.current);
    }
    assetsHoverTimeoutRef.current = setTimeout(() => {
      setAssetsOpen(false);
    }, 150);
  };

  useEffect(() => {
    return () => {
      if (assetsHoverTimeoutRef.current) {
        clearTimeout(assetsHoverTimeoutRef.current);
      }
    };
  }, []);

  const openProfileMenu = () => {
    if (profileHoverTimeoutRef.current) {
      clearTimeout(profileHoverTimeoutRef.current);
    }
    setProfileOpen(true);
  };

  const closeProfileMenuWithDelay = () => {
    if (profileHoverTimeoutRef.current) {
      clearTimeout(profileHoverTimeoutRef.current);
    }
    profileHoverTimeoutRef.current = setTimeout(() => {
      setProfileOpen(false);
    }, 150);
  };

  useEffect(() => {
    return () => {
      if (profileHoverTimeoutRef.current) {
        clearTimeout(profileHoverTimeoutRef.current);
      }
    };
  }, []);

  const openNotifMenu = () => {
    if (notifHoverTimeoutRef.current) {
      clearTimeout(notifHoverTimeoutRef.current);
    }
    setNotifOpen(true);
  };

  const closeNotifMenuWithDelay = () => {
    if (notifHoverTimeoutRef.current) {
      clearTimeout(notifHoverTimeoutRef.current);
    }
    notifHoverTimeoutRef.current = setTimeout(() => {
      setNotifOpen(false);
    }, 150);
  };

  useEffect(() => {
    return () => {
      if (notifHoverTimeoutRef.current) {
        clearTimeout(notifHoverTimeoutRef.current);
      }
    };
  }, []);

  const { data: notifiactions } = useApiRouterTypeNOTIFICATIONListNotifications(
    userUuid,
    {
      is_read: false,
      page: 1,
      page_size: 1,
    },
    {
      query: {
        queryKey: getApiRouterTypeNOTIFICATIONListNotificationsQueryKey(userUuid, {
          is_read: false,
          page: 1,
          page_size: 1,
        }),
        refetchInterval: 60 * 2 * 1000,
        refetchIntervalInBackground: false,
        enabled: Boolean(userUuid) && isInitialized,
      },
    },
  );

  useEffect(() => {
    const check = () =>
      setIsDesktop(typeof window !== "undefined" && window.innerWidth >= LG_BREAKPOINT);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    router.prefetch("/signin");
  }, [router]);

  const prefetchRoute = useInteractionPrefetch();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" || pathname === "";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = () => {
    setIsLogoutConfirmOpen(false);
    setProfileOpen(false);
    logout();
    router.replace("/signin");
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close the profile menu on navigation
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close the profile menu when the layout switches between mobile and desktop
    setProfileOpen(false);
  }, [isDesktop]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close the assets popover on navigation or a layout switch
    setAssetsOpen(false);
  }, [pathname, isDesktop]);

  useEffect(() => {
    if (!assetsOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (assetsRef.current && !assetsRef.current.contains(target)) {
        setAssetsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setAssetsOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [assetsOpen]);

  useEffect(() => {
    if (!profileOpen || !isDesktop) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (profileMenuRef.current && !profileMenuRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [profileOpen, isDesktop]);

  useEffect(() => {
    if (!notifOpen || !isDesktop) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [notifOpen, isDesktop]);

  const profileMobileContent = (
    <>
      <ProfileInfo />
      <HeaderReferral />
      <div className="mt-4 flex flex-col gap-2">
        <Link
          href={kycHref}
          className="flex h-12 w-full items-center justify-between rounded-xl px-4 hover:bg-muted"
          onClick={() => {
            if (!kycIsApproved) {
              setProfileOpen(false);
            }
          }}
        >
          <div className="flex items-center gap-x-2 text-xs text-foreground">
            <IdCard className="h-4 w-4 shrink-0 text-muted-foreground" />
            احراز هویت
          </div>
          <div className="flex items-center gap-x-1">
            {kycPill("text-xs")}
            {!kycIsApproved && (
              <ChevronLeft className="mr-auto h-4 w-4 stroke-1 text-muted-foreground" />
            )}
          </div>
        </Link>
        {PROFILE_MENU_MOBILE_LINKS.map(({ key, title, href, icon: Icon, feature }) =>
          feature ? (
            <FeatureLink
              key={key}
              feature={feature}
              href={href}
              variant="ghost"
              className="h-14 w-full justify-start gap-2 rounded-xl px-4 py-6 text-xs font-medium text-foreground"
              onClick={key === "support" ? openSupport : undefined}
            >
              <Icon className="h-6! w-6! shrink-0 text-muted-foreground" />
              {title}
              <ChevronLeft className="mr-auto h-4 w-4 stroke-1 text-muted-foreground" />
            </FeatureLink>
          ) : (
            <Button
              key={key}
              variant="ghost"
              className="h-14 w-full justify-start gap-2 rounded-xl px-4 py-6 text-xs font-medium text-foreground"
              asChild
            >
              <Link href={href}>
                <Icon className="h-6! w-6! shrink-0 text-muted-foreground" />
                {title}
                <ChevronLeft className="mr-auto h-4 w-4 stroke-1 text-muted-foreground" />
              </Link>
            </Button>
          ),
        )}
        <div className="flex h-12 items-center gap-2 rounded-xl px-4 py-4">
          <Moon className="h-6! w-6! shrink-0 text-muted-foreground" />
          <span className="text-xs font-medium text-foreground">حالت شب</span>
          <Switch
            dir="ltr"
            className="mr-auto"
            checked={theme === "dark"}
            onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
            aria-label="تغییر حالت شب"
          />
        </div>

        <div className="absolute bottom-0 left-0 w-full p-4">
          <Button
            variant="destructive"
            className="mt-auto h-11 w-full border border-destructive bg-transparent text-destructive hover:bg-destructive/20"
            onClick={() => {
              setProfileOpen(false);
              setIsLogoutConfirmOpen(true);
            }}
          >
            <LogOut className="h-4 w-4 shrink-0 text-destructive" />
            خروج
          </Button>
        </div>
      </div>
    </>
  );

  const profileContent = (
    <>
      <ProfileInfo />
      <HeaderReferral />
      <nav className="flex flex-col gap-1 py-2" aria-label="منوی پروفایل">
        <Link
          href={kycHref}
          className="flex h-12 w-full items-center justify-between rounded-xl px-4 hover:bg-muted"
          onClick={() => {
            if (!kycIsApproved) {
              setProfileOpen(false);
            }
          }}
        >
          <div className="flex items-center gap-x-2 text-sm font-medium text-foreground">
            <IdCard className="h-4 w-4 shrink-0 text-muted-foreground" />
            احراز هویت
          </div>
          <div className="flex items-center gap-x-1">
            {kycPill("text-sm")}
            {!kycIsApproved && (
              <ChevronLeft className="mr-auto h-4 w-4 stroke-1 text-muted-foreground" />
            )}
          </div>
        </Link>
        {PROFILE_MENU_DESKTOP_LINKS.map(({ key, title, href, icon: Icon, feature }) =>
          feature ? (
            <FeatureLink
              key={key}
              feature={feature}
              href={href}
              variant="ghost"
              className="h-12 w-full justify-start gap-2 rounded-xl text-sm font-medium text-foreground"
              onClick={(event) => {
                if (key === "support") openSupport(event);
                setProfileOpen(false);
              }}
            >
              <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
              {title}
              <ChevronLeft className="mr-auto size-4 shrink-0 text-muted-foreground" />
            </FeatureLink>
          ) : (
            <Button
              key={key}
              variant="ghost"
              className="h-12 w-full justify-start gap-2 rounded-xl text-sm font-medium text-foreground"
              asChild
              onClick={() => setProfileOpen(false)}
            >
              <Link href={href}>
                <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                {title}
                <ChevronLeft className="mr-auto size-4 shrink-0 text-muted-foreground" />
              </Link>
            </Button>
          ),
        )}

        <div className="flex items-center gap-2 rounded-xl px-4 py-2">
          <Moon className="h-4 w-4 shrink-0 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">حالت شب</span>
          <Switch
            dir="ltr"
            className="mr-auto"
            checked={theme === "dark"}
            onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
            aria-label="تغییر حالت شب"
          />
        </div>

        <Button
          variant="destructive"
          className="mt-4 h-11 w-full border border-destructive bg-transparent text-destructive hover:bg-destructive/20"
          onClick={() => {
            setProfileOpen(false);
            setIsLogoutConfirmOpen(true);
          }}
        >
          <LogOut className="h-4 w-4 shrink-0 text-destructive" />
          خروج
        </Button>
      </nav>
    </>
  );

  return (
    <>
      <header className="app-chrome fixed right-0 left-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-sm max-lg:pt-(--header-safe-top)">
        <div className="mx-auto max-w-[1072px] px-4 max-lg:max-w-none max-lg:px-6">
          <div className="flex h-16 items-center justify-between gap-4 lg:h-20 lg:gap-8">
            {/* Logo */}
            <div className="flex shrink-0 items-center">
              <Link
                href="/"
                className="flex items-center no-underline transition-opacity hover:opacity-80"
              >
                {/* 
                  //TODO: replace with svg logo
                */}
                <ThemedImage
                  src="/assets/images/nargold-logo.png"
                  alt="Nargold"
                  width={24}
                  height={24}
                  preload
                />
              </Link>
            </div>

            {/* Desktop: Navigation Links */}
            <nav className="hidden flex-1 lg:flex" aria-label="Main navigation">
              <ul className="m-0 flex list-none items-center gap-6 p-0">
                {AUTHORIZED_NAV_ITEMS.map((item) => {
                  const link = (
                    <Link
                      href={item.href}
                      onMouseEnter={() => prefetchRoute(item.href)}
                      className={`text-sm font-medium no-underline transition-all duration-200 ${
                        isActive(item.href)
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {item.title}
                    </Link>
                  );
                  return item.feature ? (
                    <FeatureGate key={item.key} feature={item.feature}>
                      {({ displayType }) => (
                        <li>
                          {displayType === "DISABLED" ? (
                            <span
                              aria-disabled="true"
                              className="cursor-not-allowed text-sm font-medium text-muted-foreground opacity-50"
                            >
                              {item.title}
                              {/* {badge ? <FeatureBadge badge={badge} /> : null} */}
                            </span>
                          ) : (
                            link
                          )}
                        </li>
                      )}
                    </FeatureGate>
                  ) : (
                    <li key={item.key}>{link}</li>
                  );
                })}
              </ul>
            </nav>

            {/* Desktop: Actions – Menu (profile hover), Bell, واریز, کیف پول */}
            <div className="hidden items-center gap-2 lg:flex">
              {/* کیف پول – navigates to /wallet; hover opens the assets popover */}
              <div
                className="relative"
                ref={assetsRef}
                onMouseEnter={() => {
                  if (isDesktop && isWalletVisible) {
                    openAssetsMenu();
                  }
                }}
                onMouseLeave={() => {
                  if (isDesktop) {
                    closeAssetsMenuWithDelay();
                  }
                }}
              >
                <FeatureLink
                  feature="WALLET"
                  href="/wallet"
                  size="sm"
                  className="gap-2 text-muted-foreground"
                  variant="ghost"
                  aria-expanded={isWalletVisible ? assetsOpen : undefined}
                  onClick={() => setAssetsOpen(false)}
                >
                  {/*
                    // TODO: Change Icon
                  */}
                  <CustomWalletIcon className="h-6! w-6!" />
                  دارایی های من
                </FeatureLink>
                {assetsOpen && isWalletVisible && (
                  <div className="absolute top-full left-1/2 z-50 mt-2 w-[332px] -translate-x-1/2 rounded-3xl border bg-background px-3 py-4 shadow-lg backdrop-blur-[20px]">
                    <HeaderAssetsPopover onClose={() => setAssetsOpen(false)} />
                  </div>
                )}
              </div>

              {/* واریز – secondary button with arrow down */}
              <FeatureButton
                feature="DEPOSIT"
                variant="secondary"
                size="sm"
                className="gap-2 text-muted-foreground hover:text-foreground"
                onClick={openFiatDepositMethodModal}
              >
                <ArrowDownToLine className="h-4 w-4" />
                افزایش موجودی
              </FeatureButton>

              {/* Notifications – dropdown on desktop (opens on hover or click) */}
              {/* //TODO: Change Icon */}
              <div
                className="relative"
                ref={notifRef}
                onMouseEnter={() => {
                  if (isDesktop) {
                    openNotifMenu();
                  }
                }}
                onMouseLeave={() => {
                  if (isDesktop) {
                    closeNotifMenuWithDelay();
                  }
                }}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative size-9 rounded-lg text-muted-foreground hover:text-foreground"
                  aria-expanded={notifOpen}
                  onClick={() => setNotifOpen((prev) => !prev)}
                >
                  <Bell className="stroke-1.5 size-5!" />
                  {notifiactions && notifiactions?.data.notifications.length > 0 && (
                    <span
                      className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-brand"
                      aria-hidden
                    />
                  )}
                </Button>
                {notifOpen && (
                  <div className="absolute top-full left-1/2 z-50 mt-2 w-[320px] -translate-x-5 overflow-hidden rounded-3xl border bg-background p-0! shadow-lg">
                    <NotifBox />
                  </div>
                )}
              </div>

              {/* Profile menu – dropdown on desktop (opens on hover or click) */}
              <div
                className="relative"
                ref={profileMenuRef}
                onMouseEnter={() => {
                  if (isDesktop) {
                    openProfileMenu();
                  }
                }}
                onMouseLeave={() => {
                  if (isDesktop) {
                    closeProfileMenuWithDelay();
                  }
                }}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label="منوی پروفایل"
                  aria-expanded={profileOpen}
                  onClick={() => setProfileOpen((prev) => !prev)}
                >
                  <Menu className="h-5 w-5" />
                </Button>
                {profileOpen && (
                  <div className="absolute top-full left-1/2 z-50 mt-2 w-[375px] max-w-[calc(100vw-2rem)] -translate-x-[20px] overflow-hidden rounded-3xl border bg-background p-5 shadow-lg">
                    {profileContent}
                  </div>
                )}
              </div>
            </div>

            {/* Mobile: notifications + profile menu trigger */}
            <div className="flex items-center gap-2 lg:hidden">
              <FeatureGate feature="PROFILE_NOTIFICATION">
                {({ displayType, badge }) =>
                  displayType === "DISABLED" ? (
                    <span className="flex items-center">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="relative h-9 w-9 rounded-full"
                        aria-label="اعلان‌ها"
                        disabled
                        aria-disabled
                      >
                        <Bell className="h-5 w-5" />
                      </Button>
                      {badge ? <FeatureBadge badge={badge} /> : null}
                    </span>
                  ) : (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="relative h-9 w-9 rounded-full"
                      asChild
                    >
                      <Link href="/profile/notifications" aria-label="اعلان‌ها">
                        <Bell className="h-5 w-5" />
                        {notifiactions && notifiactions?.data.notifications.length > 0 && (
                          <span
                            className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-brand"
                            aria-hidden
                          />
                        )}
                      </Link>
                    </Button>
                  )
                }
              </FeatureGate>
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-full"
                aria-label="منوی پروفایل"
                onClick={() => setProfileOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile profile drawer – slides in from left */}
      <Sheet open={profileOpen && !isDesktop} onOpenChange={setProfileOpen}>
        <SheetContent
          side="left"
          className="flex h-full w-full max-w-none flex-col gap-0 border-0 bg-background p-0 pt-(--safe-area-top) pb-(--safe-area-bottom) sm:max-w-[360px] [&>button]:hidden"
        >
          <div className="flex items-center px-4 py-3">
            <SheetClose asChild>
              <Button variant="ghost" size="icon" aria-label="بستن منو">
                <X className="h-6! w-6!" />
              </Button>
            </SheetClose>
          </div>
          <div className="flex-1 overflow-y-auto px-4 pt-4 pb-6">{profileMobileContent}</div>
        </SheetContent>
      </Sheet>

      {/* Spacer for the fixed header; on iOS it also covers the status-bar inset. */}
      <div className="h-[calc(4rem+var(--header-safe-top))] lg:h-20" />
      <DrawerOrModal
        open={isLogoutConfirmOpen}
        onOpenChange={setIsLogoutConfirmOpen}
        title="خروج از نارگلد"
        dialogContentClassName="max-w-[360px]"
      >
        <div className="mt-2 space-y-6">
          <p className="text-xs text-foreground">آیا از خروج از حساب کاربری مطمئن هستید؟</p>
          <div className="flex flex-col gap-2">
            <Button type="button" className="w-full" variant="destructive" onClick={handleLogout}>
              خروج از حساب
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => setIsLogoutConfirmOpen(false)}
            >
              بازگشت
            </Button>
          </div>
        </div>
      </DrawerOrModal>
    </>
  );
}
