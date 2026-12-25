import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Banknote, ChevronLeft, Info, UserPlus } from "lucide-react";

import { Button, Popover, PopoverContent, PopoverTrigger, pressable } from "@nargold/uikit";

import StatefulText from "@/components/stateful-text/StatefulText";

import { useReferralLevel } from "../_lib/use-referral-level";
import { useReferralTotalBonus } from "../_lib/use-referral-total-bonus";

const ReferralRewardAndSuccessfulInvitationsCards = () => {
  const { level } = useReferralLevel();
  const { totalBonus } = useReferralTotalBonus();
  const authedCount = level?.total_referee_authed ?? 0;
  const registeredCount = authedCount + (level?.total_referee_not_authed ?? 0);

  return (
    <div className="flex h-full w-full flex-col justify-between gap-y-3 md:gap-y-0">
      <CardItem
        title="مجموع پاداش"
        defaultText="اولین پاداشتان را با دعوت دوستان دریافت کنید."
        icon={<Banknote className="h-6! w-6! stroke-1 text-brand" />}
        value={
          totalBonus && totalBonus !== "0" ? (
            <div className="mt-2 flex items-center gap-x-1">
              <StatefulText className="text-sm font-medium text-foreground">
                {totalBonus}
              </StatefulText>
              <div className="text-sm font-medium text-foreground">تومان</div>
            </div>
          ) : undefined
        }
        link="/referral/rewards"
      />
      <CardItem
        title="دعوت‌های موفق"
        defaultText="اولین دعوت موفق منتظر شماست."
        icon={<UserPlus className="h-6! w-6! stroke-1 text-brand" />}
        value={
          registeredCount !== 0 ? (
            <div className="mt-2 flex items-center gap-x-2">
              <div className="text-sm font-medium text-foreground">{authedCount} نفر</div>

              <Popover>
                <PopoverTrigger className="h-4! w-4!" asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-4! w-4! p-0! hover:bg-transparent"
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                  >
                    <Info className="h-4! w-4! stroke-1 text-muted-foreground" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-44 px-4 py-0">
                  <div className="w-full">
                    <div className="flex w-full items-center justify-between border-b border-border py-2">
                      <div className="text-xs font-normal text-foreground">
                        افراد احراز هویت کرده
                      </div>
                      <StatefulText className="text-xs font-normal text-foreground">
                        {authedCount}
                      </StatefulText>
                    </div>
                    <div className="flex w-full items-center justify-between py-2">
                      <div className="text-xs font-normal text-foreground">افراد ثبت نام کرده</div>
                      <StatefulText className="text-xs font-normal text-foreground">
                        {registeredCount}
                      </StatefulText>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          ) : null
        }
        link="/referral/invites"
      />
    </div>
  );
};

export default ReferralRewardAndSuccessfulInvitationsCards;

const CardItem = ({
  icon,
  title,
  defaultText,
  value,
  link,
}: {
  icon: ReactNode;
  title: string;
  defaultText: string;
  link: string;
  value?: ReactNode;
}) => {
  const router = useRouter();
  return (
    <div
      className="flex h-[74px] w-full cursor-pointer items-center justify-between gap-x-0 rounded-xl border border-muted bg-background p-4"
      {...pressable(() => {
        router.push(link);
      })}
    >
      <div className="flex items-center gap-x-4">
        <div className="flex items-center gap-x-4">{icon}</div>
        <div>
          <div className="text-xs font-normal text-foreground">{title}</div>
          {value ?? (
            <div className="mt-2 text-xs font-normal text-muted-foreground">{defaultText}</div>
          )}
        </div>
      </div>
      <ChevronLeft className="h-6 w-6 -translate-x-1.5 stroke-1 text-muted-foreground" />
    </div>
  );
};
