"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { BadgeCheck, Handshake, Repeat, SquarePercent, Vault, WalletMinimal } from "lucide-react";

import { formatNumberWithCommas } from "@nargold/utils";

import { ThemedImage } from "../themed-image";

type Props = {
  className?: string;
};

const FeatureSection = ({ className }: Props) => {
  return (
    <section className={`w-full px-4 py-12 lg:pt-16 lg:pb-[140px] ${className}`}>
      <div className="mx-auto flex w-full flex-col items-center lg:max-w-[1072px] lg:px-4">
        <div className="flex items-center gap-x-2">
          <Handshake className="h-5 w-5 text-brand lg:h-6 lg:w-6" />
          <span className="text-xs font-medium text-brand lg:text-sm">
            اعتماد، ارزشمندتر از طلا
          </span>
        </div>
        <div className="mt-3 text-center text-xl font-bold text-foreground md:text-3xl lg:mt-6">
          <span className="bg-linear-to-r from-amber-500 to-amber-200 bg-clip-text text-transparent">
            نارگلد؛
          </span>{" "}
          جایی برای سرمایه‌های ارزشمند
        </div>
        <div className="mt-8 flex w-full flex-col gap-3 lg:mt-16 lg:grid lg:grid-cols-[1fr_1.3fr_1fr] lg:grid-rows-2 lg:gap-4">
          <FeatureCard
            title="تضمین اصالت نقره و طلا"
            description="طلا و نقره در نارگلد با گواهی اصالت معتبر عرضه می‌شوند."
            icon={<BadgeCheck className="h-6 w-6 text-amber-800 dark:text-brand" />}
          />
          {/* <FeatureCard
            title="خرید و فروش لحظه‌ای"
            description="قیمت‌ها به‌صورت لحظه‌ای بروزرسانی می‌شود و معامله فوراً انجام می‌گیرد."
            isHero
          /> */}
          <HeroFeatureCard
            title="خرید و فروش لحظه‌ای"
            description="قیمت‌ها به‌صورت لحظه‌ای بروزرسانی می‌شود و معامله فوراً انجام می‌گیرد."
          />
          <FeatureCard
            title="تسویه و برداشت سریع"
            description="پس از فروش، مبلغ در اسرع وقت و بدون تأخیر به کیف پول واریز می‌شود."
            icon={<WalletMinimal className="h-6 w-6 text-amber-800 dark:text-brand" />}
          />
          <FeatureCard
            title="کارمزد پایین و  شفاف"
            description="معاملات با کارمزد حداقلی و کاملاً شفاف انجام می‌شود."
            icon={<SquarePercent className="h-6 w-6 text-amber-800 dark:text-brand" />}
          />
          <FeatureCard
            title="امکان دریافت فیزیکی"
            description="دارایی خود را هر زمان بخواهید می‌توانید به‌صورت فیزیکی تحویل بگیرید."
            icon={<Vault className="h-6 w-6 text-amber-800 dark:text-brand" />}
          />
        </div>
      </div>
    </section>
  );
};

interface FeatureCardProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
}

export default FeatureSection;

const FeatureCard = ({ icon, title, description }: FeatureCardProps) => {
  return (
    <div className="relative flex flex-col overflow-hidden rounded-xl border border-muted p-5 lg:p-8">
      <div className="relative z-10 flex gap-x-4 lg:block">
        {Boolean(icon) && (
          <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-yellow-400 bg-[radial-gradient(56.41%_92.36%_at_50%_-32.64%,var(--color-yellow-100)_0%,var(--color-yellow-300)_100%)] lg:mb-7 lg:h-12 lg:w-12 lg:rounded-2xl dark:border-zinc-800 dark:bg-[radial-gradient(65.74%_107.64%_at_50%_-32.64%,var(--color-zinc-700)_0%,var(--color-zinc-950)_100%)]">
            {icon}
          </div>
        )}
        <div>
          <div className="relative z-10 text-base font-bold text-primary lg:text-xl">{title}</div>
          <div className="relative z-10 mt-2 text-sm font-medium text-muted-foreground lg:max-w-[284px]">
            {description}
          </div>
        </div>
      </div>
    </div>
  );
};

const heroFeatureCardList = [
  {
    title: "طلا",
    amount: "0.5",
    value: "8011011",
    id: "1",
  },
  {
    title: "نقره",
    amount: "1",
    value: "347000",
    id: "2",
  },
  {
    title: "طلای دیجیتال",
    amount: "1",
    value: "16022022",
    id: "3",
  },
];

const Z_STEP = 28;
const Y_STEP = 35;
const SCALE_STEP = 0.05;
const INTERVAL = 2500;
const ANIM_DURATION = 500;

type AnimPhase = "idle" | "exiting" | "entering";

export const HeroFeatureCard = ({ icon, title, description }: FeatureCardProps) => {
  const [queue, setQueue] = useState(heroFeatureCardList);
  const [phase, setPhase] = useState<AnimPhase>("idle");
  const [newCardId, setNewCardId] = useState<string | null>(null);
  const animating = useRef(false);

  const advance = useCallback(() => {
    if (animating.current) return;
    animating.current = true;

    setPhase("exiting");

    setTimeout(() => {
      setQueue((prev) => {
        const next = [...prev];
        const shifted = next.shift();
        if (!shifted) return prev;
        next.push(shifted);
        setNewCardId(shifted.id);
        return next;
      });

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setPhase("entering");

          setTimeout(() => {
            setPhase("idle");
            setNewCardId(null);
            animating.current = false;
          }, ANIM_DURATION + 20);
        });
      });
    }, ANIM_DURATION + 20);
  }, []);

  useEffect(() => {
    const t = setInterval(advance, INTERVAL);
    return () => clearInterval(t);
  }, [advance]);

  return (
    <div className="relative col-2 row-[1/3] flex h-[318px] flex-col justify-end overflow-hidden rounded-xl bg-neutral-200 px-6 py-8 max-lg:order-first lg:h-auto lg:px-8 lg:py-12 dark:bg-primary-foreground">
      <ThemedImage
        src="/assets/images/home/features/home-feature-card-imag-1.webp"
        width={409}
        height={450}
        alt=""
        className="absolute top-0 right-0 z-1 h-full w-full"
      />
      <ThemedImage
        src="/assets/images/home/features/home-feature-card-noise.webp"
        width={409}
        height={450}
        alt=""
        className="absolute top-0 right-0 z-2 h-full w-full opacity-20"
      />

      <div className="absolute top-12 right-0 z-3 flex w-full flex-col items-center px-6 lg:top-[100px]">
        {queue?.map((item, index) => {
          const isExiting = phase === "exiting" && index === 0;
          const isNewCard = item.id === newCardId;

          const baseTransform = `perspective(900px) translateZ(${index * -Z_STEP}px) translateY(${index * Y_STEP}px) scale(${1 - index * SCALE_STEP})`;
          const exitTransform = `perspective(900px) translateX(-130%) translateY(0px) scale(0.9)`;
          const hiddenTransform = `perspective(900px) translateZ(${(queue.length - 1) * -Z_STEP}px) translateY(${(queue.length - 1) * Y_STEP}px) scale(${1 - (queue.length - 1) * SCALE_STEP}) translateX(-80%)`;

          let transform = baseTransform;
          let transition = `transform ${ANIM_DURATION}ms cubic-bezier(0.4,0,0.2,1), opacity ${ANIM_DURATION}ms ease`;
          let opacity = 1;

          if (isExiting) {
            transform = exitTransform;
            opacity = 0;
          } else if (isNewCard && phase !== "entering") {
            transform = hiddenTransform;
            transition = "none";
            opacity = 0;
          } else if (isNewCard && phase === "entering") {
            transform = baseTransform;
            opacity = 1;
          }

          return (
            <div
              key={item.id}
              className="absolute flex w-[calc(100%-48px)] items-center justify-between rounded-lg bg-muted px-5 py-3 shadow-2xl"
              style={{
                transform,
                opacity,
                transition,
                zIndex: queue.length - index,
              }}
            >
              <div className="flex items-center gap-x-4">
                <div className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-[radial-gradient(79.21%_129.69%_at_92.19%_-54.69%,var(--color-green-500)_0%,var(--color-green-900)_100%)]">
                  <Repeat className="h-4 w-4 text-white" />
                </div>
                <div>
                  <div className="text-sm font-normal text-muted-foreground">معامله جدید</div>
                  <div className="mt-1 text-sm font-medium text-foreground">
                    خرید {item.amount} گرم {item.title}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-x-2">
                <div className="text-sm font-normal text-muted-foreground">
                  {formatNumberWithCommas(item.value)}
                </div>
                <div className="text-sm font-normal text-muted-foreground">تومان</div>
              </div>
            </div>
          );
        })}
      </div>

      <ThemedImage
        src="/assets/images/home/features/home-feature-card-imag-ray.png"
        width={480}
        height={430}
        alt=""
        className="absolute top-0 right-0 z-11"
      />

      <div className="relative z-10 flex gap-x-4 lg:block">
        {Boolean(icon) && (
          <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-yellow-400 bg-[radial-gradient(56.41%_92.36%_at_50%_-32.64%,var(--color-yellow-100)_0%,var(--color-yellow-300)_100%)] lg:mb-7 lg:h-12 lg:w-12 lg:rounded-2xl dark:border-zinc-800 dark:bg-[radial-gradient(65.74%_107.64%_at_50%_-32.64%,var(--color-zinc-700)_0%,var(--color-zinc-950)_100%)]">
            {icon}
          </div>
        )}
        <div>
          <div className="relative z-10 text-base font-bold text-primary lg:text-xl">{title}</div>
          <div className="relative z-10 mt-2 max-w-[260px] text-sm font-medium text-muted-foreground lg:max-w-[284px]">
            {description}
          </div>
        </div>
      </div>
    </div>
  );
};
