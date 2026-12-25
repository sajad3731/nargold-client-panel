"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { Button, ChevronRight, Tabs, TabsList, TabsTrigger } from "@nargold/uikit";

import { useBackStack } from "@/lib/back-stack";

import PendingInvites from "./_components/PendingInvites";
import VerifiedInvites from "./_components/VerifiedInvites";

const Page = () => {
  const router = useRouter();
  const { goBack } = useBackStack();
  const searchParams = useSearchParams();
  const inviteType = searchParams.get("type");

  useEffect(() => {
    if (!inviteType) {
      router.replace("/referral/invites?type=verified");
    }
  }, [inviteType, router]);

  return (
    <div className="w-full pt-5 lg:py-8">
      <div className="mx-auto w-full px-4 lg:max-w-[1072px]">
        <div className="flex w-full items-center justify-between">
          <Button
            variant="ghost"
            className="h-5! p-0! hover:bg-transparent"
            onClick={() => void goBack("/referral")}
          >
            <ChevronRight className="h-4! w-4!" />
            بازگشت
          </Button>
        </div>

        <div className="mt-5 w-full rounded-3xl bg-background lg:mt-4 lg:p-6">
          <div className="text-xl font-bold text-foreground">دوستان دعوت شده</div>

          <div className="mt-5 w-full">
            <Tabs
              value={inviteType ?? "verified"}
              className=""
              onValueChange={(value) => {
                router.replace(`/referral/invites?type=${value}`);
              }}
              dir="rtl"
            >
              <TabsList
                variant="line"
                className="w-full justify-start border-b border-border lg:gap-6"
              >
                <TabsTrigger
                  className="-mb-px flex-1 rounded-none border-b-2 border-transparent pb-3.5 text-xs shadow-none! data-[state=active]:border-foreground data-[state=active]:text-foreground lg:flex-none"
                  value="verified"
                >
                  دعوت های احراز شده
                </TabsTrigger>
                <TabsTrigger
                  className="-mb-px flex-1 rounded-none border-b-2 border-transparent pb-3.5 text-xs shadow-none! data-[state=active]:border-foreground data-[state=active]:text-foreground lg:flex-none"
                  value="pending"
                >
                  دعوت های در انتظار
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="w-full">
            {inviteType === "verified" ? <VerifiedInvites /> : <PendingInvites />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;
