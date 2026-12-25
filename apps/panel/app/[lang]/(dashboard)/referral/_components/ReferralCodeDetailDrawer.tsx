import { toast } from "sonner";

import {
  Button,
  Drawer,
  DrawerContent,
  DrawerTitle,
  Share2,
  Skeleton,
  Switch,
} from "@nargold/uikit";
import { decimalize } from "@nargold/utils";

import StatefulText from "@/components/stateful-text/StatefulText";

import { useReferralCodeDetail } from "../_lib/use-referral-code-detail";
import { useSetDefaultReferralCode } from "../_lib/use-referral-codes";
import { ReferralDrawerDataRow } from "./ReferralDrawerDataRow";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  openShareBox: () => void;
  /** The code being inspected; null while the drawer is closed. */
  referBonusConfigUuid?: string | null;
  onEdit?: (referBonusConfigUuid: string) => void;
};

const ReferralCodeDetailDrawer = ({
  isOpen,
  onClose,
  openShareBox,
  referBonusConfigUuid,
  onEdit,
}: Props) => {
  // Skeletons only until the first payload — a background refetch (after
  // promoting a code) keeps the values on screen.
  const { detail, isLoading: showSkeleton } = useReferralCodeDetail(referBonusConfigUuid, {
    enabled: isOpen,
  });
  const setDefaultCode = useSetDefaultReferralCode();

  return (
    <Drawer open={isOpen} onClose={onClose}>
      <DrawerContent className="w-full p-4">
        {/* Radix requires a title on every dialog; the visible heading below
            carries the styling, so this one is screen-reader only. */}
        <DrawerTitle className="sr-only">کد دعوت</DrawerTitle>
        <div className="w-full">
          <div className="text-xl font-bold text-foreground">کد دعوت</div>
          <div className="mt-6 w-full">
            <ReferralDrawerDataRow title="'کد دعوت" isLoading={showSkeleton}>
              <div className="text-sm font-medium text-foreground">{detail?.refer_code ?? "-"}</div>
            </ReferralDrawerDataRow>
            <ReferralDrawerDataRow title="عنوان کد دعوت" isLoading={showSkeleton}>
              <div className="text-sm font-medium text-foreground">{detail?.title ?? "-"}</div>
            </ReferralDrawerDataRow>
            <ReferralDrawerDataRow title="پاداش دریافتی" isLoading={showSkeleton}>
              <div className="flex items-center gap-x-1">
                <StatefulText className="text-sm font-medium text-foreground">
                  {detail?.total_bonus ?? null}
                </StatefulText>
                <div className="text-sm font-medium text-foreground">تومان</div>
              </div>
            </ReferralDrawerDataRow>
            <ReferralDrawerDataRow title="دعوت شده‌ها" isLoading={showSkeleton}>
              <div className="flex items-center gap-x-1">
                <StatefulText className="text-sm font-medium text-foreground">
                  {detail?.total_invited ?? null}
                </StatefulText>
                <div className="text-sm font-medium text-foreground">نفر</div>
              </div>
            </ReferralDrawerDataRow>
            <ReferralDrawerDataRow title="سهم شما" isLoading={showSkeleton}>
              <StatefulText isPercentage className="text-sm font-medium text-foreground">
                {detail?.referrer_shear_percent
                  ? decimalize(detail?.referrer_shear_percent).toFixed(0)
                  : null}
              </StatefulText>
            </ReferralDrawerDataRow>
            <ReferralDrawerDataRow title="سهم دوست" isLoading={showSkeleton}>
              <StatefulText isPercentage className="text-sm font-medium text-foreground">
                {detail?.referee_shear_percent
                  ? decimalize(detail?.referee_shear_percent).toFixed()
                  : null}
              </StatefulText>
            </ReferralDrawerDataRow>
            <ReferralDrawerDataRow
              title="کد دعوت پیش فرض"
              isLoading={showSkeleton}
              skeleton={<Skeleton className="h-6 w-11 rounded-full" />}
            >
              <Switch
                dir="ltr"
                checked={!!detail?.is_default}
                disabled={!detail || setDefaultCode.isPending}
                onCheckedChange={(checked) => {
                  if (!referBonusConfigUuid) return;
                  if (checked) {
                    setDefaultCode.mutate({ referBonusConfigUuid });
                    return;
                  }
                  // There is always exactly one default; it is replaced, never removed.
                  toast.info("برای تغییر، کد دعوت دیگری را پیش فرض کنید.");
                }}
              />
            </ReferralDrawerDataRow>
          </div>

          <Button
            variant="secondary"
            className="mt-10 w-full"
            disabled={!referBonusConfigUuid || !onEdit}
            onClick={() => {
              if (referBonusConfigUuid && onEdit) {
                onEdit(referBonusConfigUuid);
                onClose();
              }
            }}
          >
            ویرایش
          </Button>
          <Button
            className="mt-3 w-full"
            onClick={() => {
              openShareBox();
              onClose();
            }}
          >
            <Share2 className="h-4! w-4!" />
            اشتراک گذاری لینک دعوت
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  );
};

export default ReferralCodeDetailDrawer;
