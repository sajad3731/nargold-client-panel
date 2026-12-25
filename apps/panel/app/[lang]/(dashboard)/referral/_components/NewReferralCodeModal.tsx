import { useEffect, useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { toast } from "sonner";

import {
  useApiRouterTypeREFERRALCreateReferralCode,
  useApiRouterTypeREFERRALUpdateReferralCode,
} from "@nargold/data";
import { Button, Checkbox, Input, Skeleton, Spinner } from "@nargold/uikit";

import { DrawerOrModal } from "@/components/drawer-or-modal";
import { useProfileUser } from "@/components/profile";
import { DiamondSlider } from "@/components/slider/DiamondSlider";
import StatefulText from "@/components/stateful-text/StatefulText";

import { levelIndex } from "../_lib/referral-level";
import { friendsShareFromShares, refererBonusPercent, splitShares } from "../_lib/referral-share";
import { levels } from "../_lib/referral-tiers";
import { useReferralCodeDetail } from "../_lib/use-referral-code-detail";
import { useInvalidateReferralCodes } from "../_lib/use-referral-codes";
import { useReferralLevel } from "../_lib/use-referral-level";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  /** When set the modal edits that code instead of creating a new one. */
  referBonusConfigUuid?: string | null;
};

const NewReferralCodeModal = ({ isOpen, onClose, referBonusConfigUuid }: Props) => {
  const [friendsShare, setFriendsShare] = useState(10);
  const [title, setTitle] = useState("");
  const [isDefault, setIsDefault] = useState(false);

  const { userUuid } = useProfileUser();
  const { level } = useReferralLevel();
  const invalidateCodes = useInvalidateReferralCodes();
  const isEditing = !!referBonusConfigUuid;

  const activeLevel = levelIndex(level?.referral_level_type);
  const medal = levels.find((item) => item.level === activeLevel)?.image_mini ?? "";
  const cap = level?.maximum_referral_fee_percent;
  const shares = splitShares(cap, friendsShare);

  const { detail, isLoading: isDetailLoading } = useReferralCodeDetail(referBonusConfigUuid, {
    enabled: isEditing,
  });
  // Until the edited code arrives the form fields hold create-defaults, which
  // would read as real values — show placeholders instead.
  const showSkeleton = isEditing && isDetailLoading;

  // Prefill on open: the edited code's values, or the create defaults.
  useEffect(() => {
    if (!isOpen) return;
    if (isEditing && detail) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- prefill the form when the modal opens or the edited code arrives
      setTitle(detail.title);
      setIsDefault(detail.is_default);
      setFriendsShare(
        friendsShareFromShares(detail.referrer_shear_percent, detail.referee_shear_percent),
      );
      return;
    }
    if (!isEditing) {
      setTitle("");
      setIsDefault(false);
      setFriendsShare(10);
    }
  }, [isOpen, isEditing, detail]);

  const onSaved = (message: string) => {
    invalidateCodes();
    toast.success(message);
    onClose();
  };

  const createCode = useApiRouterTypeREFERRALCreateReferralCode({
    mutation: { onSuccess: () => onSaved("کد دعوت ساخته شد.") },
  });
  const updateCode = useApiRouterTypeREFERRALUpdateReferralCode({
    mutation: { onSuccess: () => onSaved("کد دعوت ویرایش شد.") },
  });

  const isSubmitting = createCode.isPending || updateCode.isPending;
  // Saving before the code lands would write the create-defaults over it.
  const canSubmit = !isSubmitting && !showSkeleton;
  // A code that is already the default cannot be demoted here — the user
  // promotes another code instead.
  const isDefaultLocked = isEditing && !!detail?.is_default;

  const onSubmit = () => {
    if (!canSubmit) return;
    const payload = {
      // The title is optional; unnamed codes fall back to a generic label.
      title: title.trim() || "کد دعوت",
      referer_bonus_percent: refererBonusPercent(friendsShare),
      is_default: isDefaultLocked ? true : isDefault,
    };
    if (isEditing) {
      updateCode.mutate({
        userUuid,
        referBonusConfigUuid,
        data: payload,
      });
      return;
    }
    createCode.mutate({ userUuid, data: payload });
  };

  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={onClose}
      dialogContentClassName="w-[400px]"
      title={
        <div className="flex w-full justify-between">
          <div className="text-xl font-bold text-primary">
            {isEditing ? "ویرایش کد دعوت" : "ساخت کد دعوت"}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="hidden h-6! w-6! items-center justify-center border-none! p-0! text-foreground transition-colors lg:flex"
            aria-label="بستن"
          >
            <X className="h-6! w-6!" />
          </button>
        </div>
      }
      showCloseButton={false}
    >
      <div className="w-full pt-2">
        <div className="flex w-full items-center justify-between">
          <div className="text-sm font-normal text-foreground">سطح فعلی دریافت پاداش شما</div>
          <div className="flex items-center gap-x-2">
            {medal ? (
              <Image
                src={medal}
                alt="referral-level-medal"
                width={16}
                height={16}
                className="h-4 w-4"
              />
            ) : (
              <Skeleton className="h-4 w-4" />
            )}
            <div className="text-sm font-normal text-foreground">{level?.title}</div>
            <div className="rounded-sm bg-muted px-1 py-0.5">
              <StatefulText isPercentage className="text-xs font-normal text-muted-foreground">
                {cap ?? null}
              </StatefulText>
            </div>
          </div>
        </div>

        <div className="mt-6 flex w-full items-center justify-between">
          <div className="text-sm font-normal text-foreground">سهم دوستان را مشخص کنید</div>
          {showSkeleton ? (
            <Skeleton className="h-4 w-10" />
          ) : (
            <StatefulText className="text-sm font-normal text-muted-foreground" isPercentage>
              {friendsShare}
            </StatefulText>
          )}
        </div>

        <div className="mt-6 w-full">
          <DiamondSlider
            value={friendsShare}
            min={0}
            max={100}
            step={10}
            // Same footprint as the live slider — no shift when the code lands.
            disabled={showSkeleton}
            onValueChange={setFriendsShare}
            aria-label="سهم دوستان"
            formatValue={(v) => `${v}٪`}
          />
        </div>

        <div className="mt-5 flex w-full flex-row-reverse items-center justify-between gap-x-2 rounded-xl border border-muted p-3">
          <div className="flex flex-1 flex-col items-center gap-y-2">
            {showSkeleton ? (
              <Skeleton className="h-5 w-10" />
            ) : (
              <StatefulText isPercentage className="text-base font-semibold text-foreground">
                {friendsShare}
              </StatefulText>
            )}
            <div className="text-xs font-normal text-muted-foreground">ضریب توزیع سهم</div>
          </div>

          <div className="text-base font-normal text-muted-foreground">*</div>

          <div className="flex flex-1 flex-col items-center gap-y-2">
            <StatefulText isPercentage className="text-base font-semibold text-foreground">
              {cap ?? null}
            </StatefulText>
            <div className="text-xs font-normal text-muted-foreground">درصد پاداش شما</div>
          </div>

          <div className="text-base font-normal text-muted-foreground">=</div>

          <div className="flex flex-1 flex-col items-center gap-y-2">
            {showSkeleton ? (
              <Skeleton className="h-5 w-10" />
            ) : (
              <StatefulText isPercentage className="text-base font-semibold text-foreground">
                {shares.referee}
              </StatefulText>
            )}
            <div className="text-xs font-normal text-muted-foreground">سهم دوستان</div>
          </div>
        </div>

        <div className="mt-3 flex w-full items-center justify-between">
          <div className="text-xs font-normal text-foreground">سهم شما: </div>
          {showSkeleton ? (
            <Skeleton className="h-3.5 w-10" />
          ) : (
            <StatefulText isPercentage className="text-xs font-normal text-muted-foreground">
              {shares.referrer}
            </StatefulText>
          )}
        </div>

        <div className="mt-3 flex w-full items-center justify-between">
          <div className="text-xs font-normal text-foreground">سهم دوستان: </div>
          {showSkeleton ? (
            <Skeleton className="h-3.5 w-10" />
          ) : (
            <StatefulText isPercentage className="text-xs font-normal text-muted-foreground">
              {shares.referee}
            </StatefulText>
          )}
        </div>

        <div className="mt-6 text-sm font-medium text-foreground">عنوان کد دعوت</div>

        {showSkeleton ? (
          <Skeleton className="mt-2 h-10 w-full rounded-md" />
        ) : (
          <Input
            className="mt-2 h-10 w-full bg-transparent"
            placeholder="مثلا دوستان دانشگاه"
            value={title}
            maxLength={100}
            onChange={(e) => setTitle(e.target.value)}
          />
        )}

        <div className="mt-6 flex items-center gap-x-2">
          {showSkeleton ? (
            <Skeleton className="h-4 w-4 rounded-sm" />
          ) : (
            <Checkbox
              checked={isDefaultLocked || isDefault}
              disabled={isDefaultLocked}
              onCheckedChange={(checked) => {
                // The default code is replaced by promoting another one, never
                // demoted here — so this stays checked once it is the default.
                if (isDefaultLocked) return;
                setIsDefault(checked === true);
              }}
            />
          )}
          <div className="text-sm font-normal text-foreground">
            انتخاب به عنوان لینک دعوت پیش فرض
          </div>
        </div>

        <Button className="mt-8 w-full" disabled={!canSubmit} onClick={onSubmit}>
          {isSubmitting && <Spinner className="h-4 w-4" />}
          {!isSubmitting && (isEditing ? "ویرایش کد دعوت" : "ساخت کد دعوت")}
        </Button>
      </div>
    </DrawerOrModal>
  );
};

export default NewReferralCodeModal;
