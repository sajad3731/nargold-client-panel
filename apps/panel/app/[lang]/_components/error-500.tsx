"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

import { Button } from "@nargold/uikit";

const Error500Page = () => {
  const router = useRouter();

  return (
    <div className="flex h-[calc(100dvh-80px)] w-screen items-center justify-center">
      <div className="mx-auto flex w-full max-w-[1072px] flex-col-reverse items-center justify-center gap-y-10 p-6 lg:flex-row lg:justify-between lg:px-4">
        <div className="flex flex-col items-center lg:block">
          <div className="text-3xl font-bold text-foreground">خطای 500</div>
          <div className="mt-4 text-center text-sm font-medium text-foreground lg:text-start">
            در حال حاضر دسترسی به سرور امکان پذیر نیست. دوباره تلاش کنید.
          </div>
          <Button
            className="mt-8"
            size="lg"
            onClick={() => {
              router.refresh();
            }}
          >
            <RefreshCw className="h-4! w-4!" /> به‌روز رسانی
          </Button>
        </div>

        <Image
          src="/assets/images/errors/error-500.png"
          alt="error-500-illustration"
          width={440}
          height={280}
          className="w-full lg:w-[440px]"
        />
      </div>
    </div>
  );
};

export default Error500Page;
