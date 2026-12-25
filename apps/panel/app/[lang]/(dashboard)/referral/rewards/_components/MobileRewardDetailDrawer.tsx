import { useApiRouterTypeREPORTGetReferralBonusDetailNormalized } from "@nargold/data";
import { Button, Drawer, DrawerContent, DrawerTitle } from "@nargold/uikit";
import { formatDate } from "@nargold/utils";

import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";

import { ReferralDrawerDataRow } from "../../_components/ReferralDrawerDataRow";
import { bonusDescription, bonusUnitLabel } from "../../_lib/bonus-labels";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  type: "fee" | "invite";
  /** The bonus record being inspected; null while the drawer is closed. */
  journalEntryItemUuid?: string | null;
}

const MobileRewardDetailDrawer = ({ isOpen, onClose, type, journalEntryItemUuid }: Props) => {
  const { userUuid } = useProfileUser();
  const { data, isLoading } = useApiRouterTypeREPORTGetReferralBonusDetailNormalized(
    userUuid,
    journalEntryItemUuid ?? "",
    { query: { enabled: !!userUuid && !!journalEntryItemUuid && isOpen } },
  );
  const detail = data?.data;
  // First payload only — a cached reopen keeps the values on screen.
  const showSkeleton = isLoading && !detail;

  return (
    <Drawer open={isOpen} onClose={onClose}>
      <DrawerContent className="w-full p-4">
        {/* Radix requires a title on every dialog; the visible heading below
            carries the styling, so this one is screen-reader only. */}
        <DrawerTitle className="sr-only">پاداش دریافتی</DrawerTitle>
        <div className="text-xl font-bold text-foreground">پاداش دریافتی</div>

        <div className="mt-4 w-full">
          <ReferralDrawerDataRow title="پاداش دریافتی" isLoading={showSkeleton}>
            <div className="flex items-center gap-x-1">
              <StatefulText className="text-sm font-medium text-foreground">
                {detail?.bonus_fee_amount ?? null}
              </StatefulText>
              <div className="text-sm font-medium text-foreground">
                {bonusUnitLabel(detail?.bonus_currency_type)}{" "}
              </div>
            </div>
          </ReferralDrawerDataRow>

          <ReferralDrawerDataRow title="شرح تراکنش" isLoading={showSkeleton}>
            <div className="text-sm font-medium text-foreground">
              پاداش {bonusDescription(detail?.trade_currency_type)}
            </div>
          </ReferralDrawerDataRow>

          {type === "fee" && (
            <ReferralDrawerDataRow title="شماره کاربر دعوت شده" isLoading={showSkeleton}>
              <div className="text-right text-sm font-medium text-foreground" dir="ltr">
                {detail?.phone_number ?? "-"}
              </div>
            </ReferralDrawerDataRow>
          )}

          {type === "fee" && (
            <ReferralDrawerDataRow title="کد دعوت کاربر" isLoading={showSkeleton}>
              <div className="text-sm font-medium text-foreground">{detail?.refer_code ?? "-"}</div>
            </ReferralDrawerDataRow>
          )}

          <ReferralDrawerDataRow title="تاریخ واریز پاداش" isLoading={showSkeleton}>
            <div className="text-sm font-medium text-muted-foreground">
              {detail ? formatDate(detail.created_at) : "-"}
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

export default MobileRewardDetailDrawer;
