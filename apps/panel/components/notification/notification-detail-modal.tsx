import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";

import {
  getApiRouterTypeNOTIFICATIONListNotificationsQueryKey,
  useApiRouterTypeNOTIFICATIONMarkAsRead,
  type NotificationOutputDTOV1,
} from "@nargold/data";
import { Button } from "@nargold/uikit";
import { formatDate } from "@nargold/utils";

import { useAuthStore } from "@/lib/auth";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";

import { DrawerOrModal } from "../drawer-or-modal";
import { NotificationContent } from "./notification-content";

interface Props {
  activeNotif: NotificationOutputDTOV1 | null;
  closeNotifDetail: () => void;
}

const NotificationDetailModal = ({ activeNotif, closeNotifDetail }: Props) => {
  const queryClient = useQueryClient();
  const userUuid = useAuthStore((s) => s.user?.id) ?? getStoredUserUuid() ?? "";
  const { mutate } = useApiRouterTypeNOTIFICATIONMarkAsRead({
    mutation: {
      onSuccess: () => {
        void queryClient.invalidateQueries({
          queryKey: getApiRouterTypeNOTIFICATIONListNotificationsQueryKey(userUuid),
        });
      },
    },
  });

  useEffect(() => {
    if (activeNotif && !activeNotif.is_read) {
      mutate({
        userUuid,
        notificationUuid: activeNotif.notification_uuid,
      });
    }
  }, [activeNotif, mutate, userUuid]);

  return (
    <DrawerOrModal
      open={!!activeNotif}
      onOpenChange={closeNotifDetail}
      title={
        <div className="flex w-full justify-between">
          <div>
            <div className="text-xl font-bold text-primary">{activeNotif?.title}</div>
            <div className="mt-1.5 text-xs font-bold text-muted-foreground">
              {activeNotif?.created_at ? formatDate(activeNotif?.created_at) : ""}
            </div>
          </div>
          <button
            type="button"
            onClick={closeNotifDetail}
            className="flex h-6! w-6! items-center justify-center border-none! text-foreground transition-colors"
            aria-label="بستن"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      }
      dialogContentClassName="max-w-[370px]"
      showCloseButton={false}
    >
      <div className="w-full pt-3">
        {!!activeNotif?.image_url && (
          // eslint-disable-next-line @next/next/no-img-element -- API-supplied image of unknown size, shown at its natural aspect ratio
          <img
            src={activeNotif?.image_url}
            alt="message-image"
            className="mb-6 aspect-[1/0.55]! w-full! rounded-lg bg-background"
          />
        )}
        <NotificationContent
          content={activeNotif?.message ?? ""}
          className="w-full text-sm font-medium text-muted-foreground"
        />
        {!!activeNotif?.navigation_link && (
          <a href={activeNotif?.navigation_link} className="mt-6! inline-block w-full">
            <Button variant="default" className="w-full">
              مشاهده بیشتر
            </Button>
          </a>
        )}
        <Button variant="outline" className="mt-2.5 w-full" onClick={closeNotifDetail}>
          بازگشت
        </Button>
      </div>
    </DrawerOrModal>
  );
};

export default NotificationDetailModal;
