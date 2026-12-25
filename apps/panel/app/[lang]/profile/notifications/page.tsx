import { FeatureGuard } from "@/components/features";

import NotifBox from "../../../../components/notification/notif-box";

export default function NotificationPage() {
  // profile/layout.tsx guards the parent PROFILE key.
  return (
    <FeatureGuard feature="PROFILE_NOTIFICATION">
      <div className="w-full max-w-[1040px] bg-background md:mx-auto md:w-[500px]">
        <NotifBox />
      </div>
    </FeatureGuard>
  );
}
