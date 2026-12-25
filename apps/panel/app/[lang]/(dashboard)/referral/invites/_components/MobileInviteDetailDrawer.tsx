import { useApiRouterTypeREPORTGetRefereeDetailNormalized } from "@nargold/data";
import { Button, Drawer, DrawerContent, DrawerTitle } from "@nargold/uikit";
import { formatDate } from "@nargold/utils";

import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";

import { ReferralDrawerDataRow } from "../../_components/ReferralDrawerDataRow";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  /** The referee being inspected; null while the drawer is closed. */
  userReferralUuid?: string | null;
}

const MobileInviteDetailDrawer = ({ isOpen, onClose, userReferralUuid }: Props) => {
  const { userUuid } = useProfileUser();
  const { data, isLoading } = useApiRouterTypeREPORTGetRefereeDetailNormalized(
    userUuid,
    userReferralUuid ?? "",
    { query: { enabled: !!userUuid && !!userReferralUuid && isOpen } },
  );
  const detail = data?.data;
  // First payload only — a cached reopen keeps the values on screen.
  const showSkeleton = isLoading && !detail;

  return (
    <Drawer open={isOpen} onClose={onClose}>
      <DrawerContent className="w-full p-4">
        {/* Radix requires a title on every dialog; the visible heading below
            carries the styling, so this one is screen-reader only. */}
        <DrawerTitle className="sr-only">کاربر دعوت شده</DrawerTitle>
        <div className="text-xl font-bold text-foreground">کاربر دعوت شده</div>

        <div className="mt-4 w-full">
          <ReferralDrawerDataRow title="شماره کاربر دعوت شده" isLoading={showSkeleton}>
            <div className="text-right text-sm font-medium text-foreground" dir="ltr">
              {detail?.phone_number ?? "-"}
            </div>
          </ReferralDrawerDataRow>

          <ReferralDrawerDataRow title="کد دعوت کاربر ثبت نام شده" isLoading={showSkeleton}>
            <div className="text-sm font-medium text-foreground">{detail?.refer_code ?? "-"}</div>
          </ReferralDrawerDataRow>

          <ReferralDrawerDataRow title="عنوان کد دعوت کاربر " isLoading={showSkeleton}>
            <div className="text-sm font-medium text-foreground">{detail?.title ?? "-"}</div>
          </ReferralDrawerDataRow>

          <ReferralDrawerDataRow title="مجموع درآمد" isLoading={showSkeleton}>
            <div className="flex items-center gap-x-1">
              <StatefulText className="text-sm font-medium text-foreground">
                {detail?.total_bonus_fee ?? null}
              </StatefulText>
              <div className="text-sm font-medium text-foreground">تومان </div>
            </div>
          </ReferralDrawerDataRow>

          <ReferralDrawerDataRow title="تاریخ دعوت" isLoading={showSkeleton}>
            <div className="text-sm font-medium text-muted-foreground">
              {detail ? formatDate(detail.invited_at) : "-"}
            </div>
          </ReferralDrawerDataRow>

          <ReferralDrawerDataRow title="تاریخ احراز هویت" isLoading={showSkeleton}>
            <div className="text-sm font-medium text-muted-foreground">
              {detail?.authed_at ? formatDate(detail.authed_at) : "-"}
            </div>
          </ReferralDrawerDataRow>
        </div>

        <Button variant="secondary" className="w-fulld mt-5" onClick={onClose}>
          متوجه شدم
        </Button>
      </DrawerContent>
    </Drawer>
  );
};

export default MobileInviteDetailDrawer;
