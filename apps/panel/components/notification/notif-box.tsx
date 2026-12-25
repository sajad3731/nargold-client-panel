"use client";

import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCheck } from "lucide-react";

import {
  getApiRouterTypeNOTIFICATIONListNotificationsQueryKey,
  useApiRouterTypeNOTIFICATIONListNotifications,
  useApiRouterTypeNOTIFICATIONMarkAllAsRead,
  type NotificationOutputDTOV1,
} from "@nargold/data";
import { Button, cn } from "@nargold/uikit";

import { useAuthStore } from "@/lib/auth";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";

import ApiError from "../api-error/ApiError";
import NotifBoxLoading from "./notif-box-loading";
import NotifList from "./notif-list";
import NotificationDetailModal from "./notification-detail-modal";

interface CategorizedNotifications {
  today: NotificationOutputDTOV1[];
  yesterday: NotificationOutputDTOV1[];
  last7Days: NotificationOutputDTOV1[];
  older: NotificationOutputDTOV1[];
}

function categorizeByDate(items: NotificationOutputDTOV1[]): CategorizedNotifications {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfYesterday.getDate() - 1);
  const startOfLast7Days = new Date(startOfToday);
  startOfLast7Days.setDate(startOfLast7Days.getDate() - 7);

  const result: CategorizedNotifications = {
    today: [],
    yesterday: [],
    last7Days: [],
    older: [],
  };

  for (const item of items) {
    const date = new Date(item.created_at);
    if (date >= startOfToday) {
      result.today.push(item);
    } else if (date >= startOfYesterday) {
      result.yesterday.push(item);
    } else if (date >= startOfLast7Days) {
      result.last7Days.push(item);
    } else {
      result.older.push(item);
    }
  }

  return result;
}

const NotifBox = () => {
  const queryClient = useQueryClient();
  const [activeFilter, setActiveFilter] = useState<"ALL" | "UNREAD">("ALL");
  const [activeNotif, setActiveNotif] = useState<NotificationOutputDTOV1 | null>(null);

  const userUuid = useAuthStore((s) => s.user?.id) ?? getStoredUserUuid() ?? "";
  //todo-infinit
  const { data, isLoading, isError, refetch } = useApiRouterTypeNOTIFICATIONListNotifications(
    userUuid,
    {
      is_read: activeFilter === "UNREAD" ? false : undefined,
      page: 1,
      page_size: 50,
    },
    {
      query: {
        enabled: !!userUuid,
        queryKey: getApiRouterTypeNOTIFICATIONListNotificationsQueryKey(userUuid, {
          is_read: activeFilter === "UNREAD" ? false : undefined,
          page: 1,
          page_size: 50,
        }),
      },
    },
  );

  const { mutate, isPending } = useApiRouterTypeNOTIFICATIONMarkAllAsRead({
    mutation: {
      onSuccess: () => {
        void queryClient.invalidateQueries({
          queryKey: getApiRouterTypeNOTIFICATIONListNotificationsQueryKey(userUuid, {
            is_read: activeFilter === "UNREAD" ? false : undefined,
            page: 1,
            page_size: 50,
          }),
        });
        void queryClient.invalidateQueries({
          queryKey: getApiRouterTypeNOTIFICATIONListNotificationsQueryKey(userUuid, {
            is_read: false,
            page: 1,
            page_size: 1,
          }),
        });
      },
    },
  });

  const notifications = useMemo(() => data?.data.notifications ?? [], [data?.data.notifications]);
  const noData = notifications.length === 0 && activeFilter === "ALL";
  const isAllRead = data?.data.not_read_total_count === 0;

  const categorized = useMemo(() => categorizeByDate(notifications), [notifications]);

  const openNotifDetailHandler = (value: NotificationOutputDTOV1) => {
    setActiveNotif(value);
  };

  const closeNotifDetail = () => {
    setActiveNotif(null);
  };

  const readAllHandler = () => {
    mutate({ userUuid, data: [] });
  };

  if (isError) {
    return (
      <div
        className="w-full overflow-y-auto bg-background p-0 md:max-h-[60vh] md:min-h-[300px] md:p-4"
        style={{ direction: "rtl" }}
      >
        <div className="text-xl font-bold text-foreground">اعلان‌ها</div>
        <div className="w-full py-10">
          <ApiError
            retryFunction={() => {
              void refetch();
            }}
          />
        </div>
      </div>
    );
  }

  if (isLoading) {
    return <NotifBoxLoading />;
  }

  if (noData) {
    return (
      <div
        className="w-full overflow-y-auto bg-background p-0 md:max-h-[60vh] md:min-h-[300px] md:p-4"
        style={{ direction: "rtl" }}
      >
        <div className="text-xl font-bold text-foreground">اعلان‌ها</div>
        <div className="flex w-full flex-col items-center justify-center gap-y-4 py-[100px] md:pt-14 md:pb-10">
          <Bell className="h-10 w-10 text-muted-foreground" />
          <div className="text-xs font-medium text-muted-foreground">هنوز اعلانی ندارید.</div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="w-full bg-background p-0 md:h-[60vh] md:p-4" style={{ direction: "rtl" }}>
        <div className="flex w-full items-center justify-between">
          <div className="text-xl font-bold text-foreground">اعلان‌ها</div>
          {!isAllRead && (
            <Button
              variant="ghost"
              className="px-0 hover:bg-transparent!"
              onClick={readAllHandler}
              disabled={isPending}
            >
              <CheckCheck className="h-4 w-4" />
              خواندن همه
            </Button>
          )}
        </div>
        {!isAllRead && (
          <div className="mt-4 flex items-center gap-x-2">
            <Button
              variant="outline"
              size="sm"
              className={cn(
                "shrink-0 text-xs",
                activeFilter === "ALL" ? "border-brand text-brand" : "text-muted-foreground",
              )}
              onClick={() => setActiveFilter("ALL")}
            >
              همه
            </Button>
            <Button
              variant="outline"
              size="sm"
              className={cn(
                "shrink-0 text-xs",
                activeFilter === "UNREAD" ? "border-brand text-brand" : "text-muted-foreground",
              )}
              onClick={() => setActiveFilter("UNREAD")}
            >
              خوانده نشده
            </Button>
          </div>
        )}
        {isAllRead && (
          <div className="flex w-full flex-col items-center justify-center gap-y-4 pt-14 pb-10">
            <div className="relative flex h-10 w-10 items-center justify-center">
              <Bell className="absolute h-11 w-11 stroke-1 text-muted-foreground" />
              <CheckCheck className="absolute h-3 w-3 text-muted-foreground" />
            </div>
            <div className="text-xs font-medium text-muted-foreground">
              همه اعلان‌ها خوانده شدند.
            </div>
          </div>
        )}
        <div
          className={`w-full ${isAllRead ? "h-[calc(100dvh-290px)] md:h-[calc(100%-200px)]" : "h-[calc(100dvh-168px)] md:h-[calc(100%-92px)]"} custom-scroll overflow-y-auto`}
        >
          <NotifList
            title="امروز"
            list={categorized.today}
            openNotifDetailHandler={openNotifDetailHandler}
          />
          <NotifList
            title="دیروز"
            list={categorized.yesterday}
            openNotifDetailHandler={openNotifDetailHandler}
          />
          <NotifList
            title="7 روز گذشته"
            list={categorized.last7Days}
            openNotifDetailHandler={openNotifDetailHandler}
          />
          <NotifList
            title="قدیمی‌تر"
            list={categorized.older}
            openNotifDetailHandler={openNotifDetailHandler}
          />
        </div>
      </div>

      <NotificationDetailModal activeNotif={activeNotif} closeNotifDetail={closeNotifDetail} />
    </>
  );
};

export default NotifBox;
