import { CircleCheckBig, LockKeyhole, X } from "lucide-react";

import { cn } from "@nargold/uikit";

import { ThemedImage } from "@/app/[lang]/_components/themed-image";
import { DrawerOrModal } from "@/components/drawer-or-modal";

import { levels, type Level } from "../_lib/referral-tiers";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  /** Medal index (1-5) of the user's current tier; see `_lib/referral-level.ts`. */
  activeLevel?: number;
  /** Successful (KYC-verified) invites, shown against each tier's requirement. */
  totalRefereeAuthed?: number;
};

const ReferralLevelsModal = ({
  isOpen,
  onClose,
  activeLevel = 5,
  totalRefereeAuthed = 0,
}: Props) => {
  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={onClose}
      dialogContentClassName="w-[400px] px-0"
      title={
        <div className="flex w-full flex-row-reverse justify-between p-4">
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
      <div className="custom-scroll w-full overflow-x-hidden overflow-y-auto lg:max-h-[60dvh] lg:pt-1">
        <div className="w-1/2 overflow-x-visible">
          <div
            className={`flex flex-row-reverse gap-x-4 overflow-x-visible ${LEVEL_OFFSET_CLASS[activeLevel] ?? "-translate-x-[368px]"}`}
          >
            {levels.map((item) => (
              <div key={item.level} className="flex shrink-0 flex-col items-center gap-y-2">
                <div className="relative">
                  <ThemedImage
                    width={item.level === activeLevel ? 80 : 66}
                    height={item.level === activeLevel ? 80 : 66}
                    src={item.image}
                    alt="referral-level-image"
                    className={cn(
                      "w-[66px] opacity-50",
                      item.level === activeLevel && "w-20 opacity-100",
                      item.level > activeLevel && "opacity-100",
                    )}
                  />
                  {item.level < activeLevel && (
                    <div className="absolute top-0 right-0 flex h-7 w-7 items-center justify-center rounded-full bg-primary-foreground">
                      <LockKeyhole className="h-3 w-3 text-muted-foreground" />
                    </div>
                  )}
                </div>
                {item.level === activeLevel && (
                  <div className="text-base font-bold text-foreground">{item.title}</div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex w-full flex-col gap-y-2.5 px-4">
          {levels.map((item) => (
            <LevelCard
              key={item.level}
              info={item}
              activeLevel={activeLevel}
              totalRefereeAuthed={totalRefereeAuthed}
            />
          ))}
        </div>
      </div>
    </DrawerOrModal>
  );
};

export default ReferralLevelsModal;

const LevelCard = ({
  info,
  activeLevel,
  totalRefereeAuthed,
}: {
  info: Level;
  activeLevel: number;
  totalRefereeAuthed: number;
}) => {
  return (
    <div
      className={cn(
        "w-full rounded-2xl border border-border p-4",
        info.level === activeLevel && "bg-primary-foreground",
        info.level < activeLevel - 1 && "opacity-60",
      )}
    >
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-x-3">
          <ThemedImage
            src={info.image}
            alt="referral-level-image"
            width={40}
            height={40}
            className="h-10 w-10"
          />
          <div>
            <div className="text-sm font-semibold text-foreground">{info.title}</div>
            <div className="mt-1.5 text-xs font-normal text-muted-foreground">
              سطح دریافت پاداش: <span className="text-foreground">{info.reward}%</span>
            </div>
          </div>
        </div>
        {activeLevel === info.level && (
          <div className="rounded-full border border-success px-3 py-1.5 text-xs font-medium text-success">
            سطح فعلی
          </div>
        )}
        {activeLevel - 1 === info.level && (
          <div className="rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground">
            سطح بعدی
          </div>
        )}
      </div>

      {info.level !== activeLevel && (
        <div className="mt-3 flex w-full items-center gap-x-2 border-t border-muted py-3">
          <div className="flex items-center gap-x-1">
            <CircleCheckBig className="h-4 w-4 text-muted-foreground" />
            <div className="text-sm font-normal text-muted-foreground">
              {info.invitation} / {totalRefereeAuthed}
            </div>
          </div>
          <div className="text-xs font-normal text-foreground">
            برای دریافت این سطح نیاز به {info.invitation} دعوت موفق دارید
          </div>
        </div>
      )}
    </div>
  );
};

/** Horizontal offset that centres the active level's card; level 1 (and anything else) uses the fallback. */
const LEVEL_OFFSET_CLASS: Record<number, string | undefined> = {
  5: "-translate-x-10",
  4: "-translate-x-[122px]",
  3: "-translate-x-[204px]",
  2: "-translate-x-[294px]",
};
