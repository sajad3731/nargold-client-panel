import Image from "next/image";
import Link from "next/link";
import { HomeIcon } from "lucide-react";

import { Button } from "@nargold/uikit";

const Error404Page = () => {
  return (
    <div className="flex h-[calc(100dvh-80px)] w-screen items-center justify-center">
      <div className="mx-auto flex w-full max-w-[1072px] flex-col-reverse items-center justify-center gap-y-10 p-6 lg:flex-row lg:justify-between lg:px-4">
        <div className="flex flex-col items-center lg:block">
          <div className="text-3xl font-bold text-foreground">خطای 404</div>
          <div className="mt-4 text-center text-sm font-medium text-foreground lg:text-start">
            صفحه مورد نظر پیدا نشد. دوباره از خانه شروع کنید.
          </div>
          <Link href="/">
            <Button className="mt-8" size="lg">
              <HomeIcon className="h-4! w-4!" /> بازگشت به خانه
            </Button>
          </Link>
        </div>

        <Image
          src="/assets/images/errors/error-404.png"
          alt="error-404-illustration"
          width={440}
          height={280}
          className="w-full lg:w-[440px]"
        />
      </div>
    </div>
  );
};

export default Error404Page;
