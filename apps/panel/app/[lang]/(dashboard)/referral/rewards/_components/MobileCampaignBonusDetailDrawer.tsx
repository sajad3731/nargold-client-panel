import { useApiRouterTypeMARKETINGGetCampaignBonusNormalized } from "@nargold/data";
import { Button, Drawer, DrawerContent, DrawerTitle } from "@nargold/uikit";
import { decimalize, formatDate } from "@nargold/utils";

import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";

import { ReferralDrawerDataRow } from "../../_components/ReferralDrawerDataRow";
import { bonusUnitLabel } from "../../_lib/bonus-labels";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  /** The payout record being inspected; null while the drawer is closed. */
  campaignPayoutUuid?: string | null;
}

const MobileCampaignBonusDetailDrawer = ({ isOpen, onClose, campaignPayoutUuid }: Props) => {
  const { userUuid } = useProfileUser();
  const { data, isLoading } = useApiRouterTypeMARKETINGGetCampaignBonusNormalized(
    userUuid,
    campaignPayoutUuid ?? "",
    { query: { enabled: !!userUuid && !!campaignPayoutUuid && isOpen } },
  );
  const detail = data?.data;
  // First payload only — a cached reopen keeps the values on screen.
  const showSkeleton = isLoading && !detail;

  return (
    <Drawer open={isOpen} onClose={onClose}>
      <DrawerContent className="w-full p-4">
        {/* Radix requires a title on every dialog; the visible heading below
            carries the styling, so this one is screen-reader only. */}
        <DrawerTitle className="sr-only">پاداش دعوت</DrawerTitle>
        <div className="text-xl font-bold text-foreground">پاداش دعوت</div>

        <div className="mt-4 w-full">
          <ReferralDrawerDataRow title="کمپین" isLoading={showSkeleton}>
            <div className="text-sm font-medium text-foreground">
              {detail?.campaign_title ?? "-"}
            </div>
          </ReferralDrawerDataRow>

          <ReferralDrawerDataRow title="پاداش دریافتی" isLoading={showSkeleton}>
            <div className="flex items-center gap-x-1">
              <StatefulText className="text-sm font-medium text-foreground">
                {decimalize(detail?.amount).toFixed() ?? null}
              </StatefulText>
              <div className="text-sm font-medium text-foreground">
                {bonusUnitLabel(detail?.currency_type)}{" "}
                {detail?.currency_type !== "IRR" ? detail?.currency_type_meta.persian_name : ""}
              </div>
            </div>
          </ReferralDrawerDataRow>

          <ReferralDrawerDataRow title="ارزش (تومان)" isLoading={showSkeleton}>
            <StatefulText className="text-sm font-medium text-foreground">
              {detail?.value_in_irr ?? null}
            </StatefulText>
          </ReferralDrawerDataRow>

          <ReferralDrawerDataRow title="تاریخ واریز پاداش" isLoading={showSkeleton}>
            <div className="text-sm font-medium text-muted-foreground">
              {detail ? formatDate(detail.created_at) : "-"}
            </div>
          </ReferralDrawerDataRow>
        </div>

        <Button variant="secondary" className="mt-5 w-full" onClick={onClose}>
          متوجه شدم
        </Button>
      </DrawerContent>
    </Drawer>
  );
};

export default MobileCampaignBonusDetailDrawer;
