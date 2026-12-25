"use client";

import { CreditCard, HandCoins, Repeat2, ShieldCheck } from "lucide-react";

const shortFeaturesList = [
  {
    id: "1",
    title: "نگهداری امن دارایی",
    icon: ShieldCheck,
  },
  {
    id: "2",
    title: "خرید و فروش آنی",
    icon: Repeat2,
  },
  {
    id: "3",
    title: "نقد کردن آسانِ دارایی",
    icon: CreditCard,
  },
  {
    id: "4",
    title: "خرید با هر بودجه",
    icon: HandCoins,
  },
];

export function ShortFeaturesSection() {
  return (
    <section className="w-full bg-[#18181B]">
      <div className="mx-auto flex w-full flex-wrap items-center gap-4 px-8 py-6 md:px-4 md:py-10 lg:max-w-[1072px]">
        {shortFeaturesList.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              className="flex w-[calc(50%-8px)] flex-col items-center justify-center gap-2 md:w-fit md:flex-1 md:flex-row"
            >
              <Icon className="h-6 w-6 text-brand" />
              <div className="text-sm font-normal text-[#A1A1AA]">{item.title}</div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// const Icon = featureIcons[key as keyof typeof featureIcons] || Zap;
//  <Icon className="w-5 h-5 m-1 md:w-10 md:h-10 text-brand" />
