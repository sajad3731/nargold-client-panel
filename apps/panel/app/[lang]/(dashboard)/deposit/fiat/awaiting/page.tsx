"use client";

import React, { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CreditCard, Landmark, Wallet } from "lucide-react";

import { Button, cn } from "@nargold/uikit";

import { useFiatDepositMethodModal } from "@/components/fiat-deposit-method";

import { DepositHeader } from "../_components/deposit-header";
import type { DepositFlowKind } from "../_data/platform-account";
import { SuccessCardDecoration } from "../[uuid]/_components/success-card-decoration";

interface AwaitingContent {
  title: string;
  description: string;
  icon: React.ReactNode;
}

function getAwaitingContent(flow: DepositFlowKind): AwaitingContent {
  if (flow === "account-to-account") {
    return {
      title: "حساب به حساب",
      description: "مبلغ واریزی شما تا حداکثر ۳۰ دقیقه پس از اولین سیکل پایا به حساب اضافه می‌شود.",
      icon: <Landmark className="size-10" strokeWidth={1} />,
    };
  }
  return {
    title: "کارت به کارت",
    description: "پس از واریز موفق، حداکثر تا ۱۰ دقیقه مبلغ به حساب شما افزوده می‌شود.",
    icon: (
      <div className="relative">
        <CreditCard className="size-10" strokeWidth={1} />
        <CreditCard
          className="absolute -right-1 -bottom-1 size-8 fill-background"
          strokeWidth={1.2}
        />
      </div>
    ),
  };
}

function DepositAwaitingContent() {
  const router = useRouter();
  const { open: openFiatDepositMethodModal } = useFiatDepositMethodModal();
  const searchParams = useSearchParams();
  const flow: DepositFlowKind =
    searchParams.get("flow") === "account-to-account" ? "account-to-account" : "card-to-card";

  const { title, description, icon } = getAwaitingContent(flow);

  return (
    <div className="mx-auto w-full max-w-[1040px] md:pt-8">
      <div className="mx-auto w-full md:max-w-[404px]">
        <DepositHeader onBack={openFiatDepositMethodModal} showHelp={false} />{" "}
        <div
          className="relative isolate flex min-h-svh flex-col gap-4 overflow-hidden bg-background p-6 md:min-h-auto md:rounded-3xl md:shadow-card-md"
          dir="rtl"
        >
          <SuccessCardDecoration />
          <div className="relative z-10 mt-10 flex flex-col items-center gap-4 py-4 md:mt-20">
            <div className={cn("flex size-16 items-center justify-center rounded-full text-brand")}>
              {icon}
            </div>

            <div className="flex flex-col items-center gap-1 text-center">
              <h1 className="text-xl leading-7 font-bold tracking-[-0.6px] text-foreground">
                {title}
              </h1>
              <p className="max-w-[260px] text-center text-xs leading-4 font-medium text-foreground">
                {description}
              </p>
            </div>
          </div>

          <p className="relative z-10 text-center text-[10px] leading-4 text-muted-foreground">
            در غیر این صورت با پشتیبانی تماس بگیرید.
          </p>

          <div className="relative z-10 mt-auto flex flex-col gap-2.5 md:mt-10">
            <Button size="lg" className="h-14 w-full gap-1" onClick={() => router.push("/wallet")}>
              <Wallet className="size-4" strokeWidth={1.75} />
              بازگشت به کیف پول
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DepositAwaitingPage() {
  return (
    <Suspense fallback={null}>
      <DepositAwaitingContent />
    </Suspense>
  );
}
