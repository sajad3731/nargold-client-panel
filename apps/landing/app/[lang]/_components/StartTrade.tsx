import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { Button } from "@nargold/uikit";

const StartTrade = () => {
  return (
    <div className="flex w-full items-center justify-center bg-brand py-10 lg:py-8">
      <div className="mx-auto flex w-full flex-col items-center justify-between gap-y-4 px-4 lg:max-w-[1072px] lg:flex-row lg:px-[90px]">
        <p className="hidden text-xl font-bold text-[#09090B] lg:block">
          یه پس انداز شیرین! خرید و فروش آنلاین طلای آب شده
        </p>
        <p className="block text-center text-xl font-bold text-[#09090B] lg:hidden">
          یه پس انداز شیرین! <br />
          خرید و فروش آنلاین طلای آب شده
        </p>
        <Link href={`${process.env.NEXT_PUBLIC_PANEL_URL ?? ""}/signin?redirect=/trade`}>
          <Button
            variant="secondary"
            size="lg"
            className="w-full bg-[#27272A] text-white hover:bg-[#141416] lg:w-auto"
          >
            خرید طلا <ChevronLeft className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default StartTrade;
