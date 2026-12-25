import type { ReactNode } from "react";
import { ArrowLeftRight, BellDot, ChevronLeft, Newspaper, Shield, Wallet } from "lucide-react";

import type { NotificationOutputDTOV1 } from "@nargold/data";
import { pressable } from "@nargold/uikit";
import { formatDate } from "@nargold/utils";

import { NotificationContent } from "./notification-content";

//todo-move to utils
function smartDate(dateInput: string | Date): string {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const MS_IN_24H = 24 * 60 * 60 * 1000;

  if (diffMs < 0) {
    // Future date — fall back to formatDate
    return formatDate(date.toISOString());
  }

  if (diffMs < MS_IN_24H) {
    if (diffSeconds < 60) {
      return "همین الان";
    }
    if (diffMinutes < 60) {
      return `${diffMinutes} دقیقه پیش`;
    }
    return `${diffHours} ساعت پیش`;
  }

  return formatDate(date.toISOString(), { day: "numeric", month: "long" });
}

interface NotifItem {
  info: NotificationOutputDTOV1;
  openNotifDetailHandler: (value: NotificationOutputDTOV1) => void;
}

const getNotifByCategory = (category: string, isRead: boolean): ReactNode => {
  switch (category) {
    case "NEWS":
      return (
        <Newspaper className={`h-5 w-5 ${!isRead ? "text-brand" : "text-muted-foreground"}`} />
      );
    case "GENERAL":
      return <BellDot className={`h-5 w-5 ${!isRead ? "text-brand" : "text-muted-foreground"}`} />;
    case "SECURITY":
      return <Shield className={`h-5 w-5 ${!isRead ? "text-brand" : "text-muted-foreground"}`} />;

    case "ASSET":
      return <Wallet className={`h-5 w-5 ${!isRead ? "text-brand" : "text-muted-foreground"}`} />;

    //todo-icon
    case "TRADE":
      return (
        <ArrowLeftRight className={`h-5 w-5 ${!isRead ? "text-brand" : "text-muted-foreground"}`} />
      );

    default:
      return <BellDot className={`h-5 w-5 ${!isRead ? "text-brand" : "text-muted-foreground"}`} />;
  }
};

const NotifItem = ({ info, openNotifDetailHandler }: NotifItem) => {
  return (
    <div
      className="flex w-full cursor-pointer items-center gap-x-2 border-b border-border py-6 last:border-none"
      {...pressable(() => {
        openNotifDetailHandler(info);
      })}
    >
      <div className="flex flex-1 items-center gap-x-2">
        <div className="relative h-9 w-9 shrink-0">
          <div className="flex h-full w-full items-center justify-center rounded-full bg-primary-foreground">
            {getNotifByCategory(info.category_type, info.is_read)}
          </div>
          {!info.is_read && (
            <span
              className="absolute top-0.5 right-0.5 h-2 w-2 rounded-full bg-brand"
              aria-hidden
            />
          )}
        </div>

        <div className="flex-1">
          <div className="text-sm font-bold text-foreground">{info.title}</div>
          <NotificationContent
            content={info.message}
            truncate
            className="mt-1.5 text-xs font-medium text-muted-foreground"
          />
          <div className="mt-1.5 text-xs font-medium text-muted-foreground">
            {smartDate(
              info.created_at.endsWith("Z") ? info.created_at : info.created_at.concat("Z"),
            )}
          </div>
        </div>
      </div>

      <ChevronLeft className="h-5 w-5 text-muted-foreground" />
    </div>
  );
};

export default NotifItem;
