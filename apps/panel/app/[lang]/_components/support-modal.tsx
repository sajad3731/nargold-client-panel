import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeftIcon, MailIcon, MessagesSquareIcon, PhoneCallIcon } from "lucide-react";

import {
  getContentGetSiteContentQueryKey,
  useContentGetSiteContent,
  type GetUserOutputDTOV1,
} from "@nargold/data";
import { cn, pressable } from "@nargold/uikit";

import { DrawerOrModal } from "@/components/drawer-or-modal";
import { FeatureBadge, FeatureGate } from "@/components/features";
import { useProfileUser } from "@/components/profile";
import { useFeature, type FeatureKey } from "@/lib/features";

import { loadGoftino, openGoftino } from "./goftino";

export { openGoftino } from "./goftino";

const stripHtml = (value?: string) => (value ? value.replace(/<[^>]*>/g, "").trim() : "");

const setUserOnGoftino = (apiUser?: GetUserOutputDTOV1) => {
  window.Goftino?.setUser({
    forceUpdate: true,
    metadata: apiUser?.national_code
      ? [
          {
            key: "national_code",
            value: apiUser?.national_code,
          },
        ]
      : [],
    name: `${apiUser?.first_name} ${apiUser?.last_name}`,
    phone: apiUser?.phone_number,
  });
};

export const SupportModal = () => {
  const searchParams = useSearchParams();
  const isSupport = searchParams.get("support") === "true";
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { apiUser } = useProfileUser();
  const { state: supportFeature } = useFeature("SUPPORT");

  // Contact details are only ever read inside the open modal, so the two
  // requests are deferred until it opens. Fetching them on mount put two CORS
  // preflights plus two GETs on the initial load of every authenticated page,
  // competing with the queries the visible dashboard actually needs.
  const contactEnabled = open || isSupport;
  const { data: phoneContent } = useContentGetSiteContent("phonenumber", {
    query: {
      queryKey: getContentGetSiteContentQueryKey("phonenumber"),
      enabled: contactEnabled,
    },
  });
  const { data: emailContent } = useContentGetSiteContent("email", {
    query: {
      queryKey: getContentGetSiteContentQueryKey("email"),
      enabled: contactEnabled,
    },
  });

  const phoneNumber = stripHtml(phoneContent?.data?.body_html) || "-";
  const email = stripHtml(emailContent?.data?.body_html) || "-";

  /**
   * Goftino is ~180 KB of third-party JS. Loading it during mount landed it in
   * the middle of the dashboard's LCP window; deferring to idle keeps the chat
   * warm for a later click without competing for network or main thread while
   * the page is still painting. `openGoftino` loads it on demand anyway, so a
   * user who clicks before idle fires loses nothing.
   */
  useEffect(() => {
    let cancelled = false;
    const warm = () => {
      if (!cancelled) loadGoftino();
    };

    if (typeof window.requestIdleCallback === "function") {
      const handle = window.requestIdleCallback(warm, { timeout: 5000 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback?.(handle);
      };
    }

    const handle = window.setTimeout(warm, 3000);
    return () => {
      cancelled = true;
      window.clearTimeout(handle);
    };
  }, []);

  useEffect(() => {
    if (apiUser?.phone_number) {
      setUserOnGoftino(apiUser);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-identify only when the phone number changes, not on every refetch of the user object
  }, [apiUser?.phone_number]);

  const supportOptions: Array<{
    title: string;
    description: string;
    icon: React.ReactNode;
    onClick: () => void;
    feature: FeatureKey;
  }> = [
    {
      title: "چت آنلاین",
      description: "گفتگوی آنلاین با پشتیبانی",
      icon: <MessagesSquareIcon className="size-6 stroke-1 text-muted-foreground" />,
      onClick: () => {
        onOpenChange(false);
        openGoftino();
      },
      feature: "SUPPORT_CHAT",
    },
    {
      title: phoneNumber,
      description: "تماس تلفنی روزهای کاری از 8 تا 18",
      icon: <PhoneCallIcon className="size-6 stroke-1 text-muted-foreground" />,
      onClick: () => {
        onOpenChange(false);
        window.open(`tel:${phoneNumber.replace(/\s+/g, "")}`, "_blank");
      },
      feature: "SUPPORT_CALL",
    },
    {
      title: "ایمیل",
      description: email,
      icon: <MailIcon className="size-6 stroke-1 text-muted-foreground" />,
      onClick: () => {
        onOpenChange(false);
        window.open(`mailto:${email}`, "_blank");
      },
      feature: "SUPPORT_EMAIL",
    },
  ];

  // Closing replaces the `support` entry rather than pushing a new one, so browser
  // Back leaves the page instead of landing on `?support=true` and reopening this.
  const onOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has("support")) return;
    params.delete("support");
    const query = params.toString();
    const { pathname } = window.location;
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  // The URL drives the modal: links set `support`, browser Back clears it.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mirror the support query param, which also changes on browser Back
    setOpen(isSupport);
  }, [isSupport]);

  if (supportFeature.displayType === "HIDDEN") {
    return null;
  }

  return (
    <DrawerOrModal
      open={open}
      onOpenChange={onOpenChange}
      title="تماس با پشتیبانی"
      dialogContentClassName="max-w-md"
    >
      <div className="">
        <div className="mt-6 flex flex-col gap-2">
          {supportOptions.map((option) => (
            <FeatureGate key={option.title} feature={option.feature}>
              {({ displayType, badge }) => {
                const disabled = displayType === "DISABLED";
                return (
                  <div
                    {...(disabled
                      ? { role: "button", "aria-disabled": true }
                      : pressable(option.onClick))}
                    className={cn(
                      "flex cursor-pointer items-center gap-4 rounded-xl bg-muted p-4",
                      disabled && "cursor-not-allowed opacity-50",
                    )}
                  >
                    {option.icon}
                    <div className="flex flex-col">
                      <div className="flex items-center">
                        <p dir="ltr" className="text-right text-sm font-bold text-foreground">
                          {option.title}
                        </p>
                        {disabled && badge ? <FeatureBadge badge={badge} /> : null}
                      </div>
                      <p className="text-sm text-muted-foreground">{option.description}</p>
                    </div>
                    <ChevronLeftIcon className="mr-auto size-6 stroke-1 text-muted-foreground" />
                  </div>
                );
              }}
            </FeatureGate>
          ))}
        </div>
      </div>
    </DrawerOrModal>
  );
};
