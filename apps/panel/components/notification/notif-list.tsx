import type { NotificationOutputDTOV1 } from "@nargold/data";

import NotifItem from "./notif-item";

interface NotifListProps {
  title: string;
  list: NotificationOutputDTOV1[];
  openNotifDetailHandler: (value: NotificationOutputDTOV1) => void;
}

const NotifList = ({ list, title, openNotifDetailHandler }: NotifListProps) => {
  return (
    <>
      {list.length > 0 ? (
        <div className="mt-4 w-full">
          <div className="text-xs font-bold text-muted-foreground">{title}</div>
          <div className="w-full">
            {list.map((item) => (
              <NotifItem
                key={item.notification_uuid}
                info={item}
                openNotifDetailHandler={openNotifDetailHandler}
              />
            ))}
          </div>
        </div>
      ) : null}
    </>
  );
};

export default NotifList;
