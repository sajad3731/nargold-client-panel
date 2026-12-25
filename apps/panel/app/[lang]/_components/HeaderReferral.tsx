import { useRouter } from "next/navigation";
import { ChevronLeft, CopyIcon } from "lucide-react";
import { toast } from "sonner";

import {
  getApiRouterTypeREFERRALGetReferralConfigQueryKey,
  useApiRouterTypeREFERRALGetReferralConfig,
} from "@nargold/data";
import { Button, pressable, Skeleton } from "@nargold/uikit";

import { useProfileUser } from "@/components/profile";

import { ThemedImage } from "./themed-image";

const HeaderReferral = () => {
  const router = useRouter();
  const { userUuid } = useProfileUser();
  const { data, isLoading } = useApiRouterTypeREFERRALGetReferralConfig(userUuid, {
    query: {
      queryKey: getApiRouterTypeREFERRALGetReferralConfigQueryKey(userUuid),
      enabled: !!userUuid,
    },
  });

  const handleCopyCode = async () => {
    if (!data?.data.refer_code) {
      toast.error("کد دعوت در دسترس نیست.");
      return;
    }

    try {
      await navigator.clipboard.writeText(data?.data.refer_code);
      toast.success("کد دعوت کپی شد.");
    } catch {
      toast.error("کپی کد دعوت ناموفق بود.");
    }
  };

  return (
    <div
      className="relative mt-6 flex w-full cursor-pointer items-center justify-between overflow-hidden rounded-lg bg-slate-100 px-5 py-4 dark:bg-primary-foreground"
      {...pressable(() => {
        router.push("/referral");
      })}
    >
      <ThemedImage
        src="/assets/images/header/header-menu-referral-1.webp"
        width={343}
        height={120}
        alt=""
        className="absolute right-0 bottom-0 z-1 w-full"
      />
      <ThemedImage
        src="/assets/images/header/header-menu-referral-3.png"
        width={110}
        height={123}
        alt=""
        className="absolute left-0 z-2 h-full"
      />
      <div className="relative z-3">
        <div className="flex items-center gap-x-1">
          <div className="text-sm font-normal text-muted-foreground">دعوت از دوستان</div>
          <ChevronLeft className="h-4 w-4 text-muted-foreground" />
        </div>
        <div className="mt-2 text-xs font-normal text-foreground">
          با دعوت دوستان پاداش دریافت کنید
        </div>
      </div>
      <div className="relative z-3 flex cursor-pointer items-center gap-x-2 rounded-full border-b border-[#E4E4E7] bg-background/70 px-3 py-2 dark:border-[#3F3F46]">
        {isLoading ? (
          <Skeleton className="h-5 w-20 rounded-full" />
        ) : (
          <div className="text-sm font-normal text-foreground">{data?.data.refer_code}</div>
        )}
        <Button
          variant="ghost"
          className="h-4! w-4! p-0!"
          onClick={(e) => {
            e.stopPropagation();
            void handleCopyCode();
          }}
          disabled={isLoading}
        >
          <CopyIcon className="h-4 w-4 text-foreground" />
        </Button>
      </div>
    </div>
  );
};

export default HeaderReferral;
