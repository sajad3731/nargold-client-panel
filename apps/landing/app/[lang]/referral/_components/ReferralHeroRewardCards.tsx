"use client";

import { useEffect, useRef, useState } from "react";

import "./hero-reward-cards.css";

type Reward = {
  id: string | number;
  phone: string;
  amount: string;
};

const rewards: Reward[] = [
  { id: 1, phone: "0910******11", amount: "۳۴۱٬۵۰۰ تومان" },
  { id: 2, phone: "0912******89", amount: "۱۲۰٬۰۰۰ تومان" },
  { id: 3, phone: "0912******48", amount: "۸۹۰٬۰۰۰ تومان" },
];

const ENTER_DURATION = 1400; // باید با CSS یکی باشه
const PAUSE_DURATION = 1600;
const EXIT_DURATION = 700; // باید با CSS یکی باشه

type DisplayItem = {
  key: number;
  reward: Reward;
  phase: "enter" | "exit";
};

const ReferralHeroRewardCards = () => {
  const [items, setItems] = useState<DisplayItem[]>([
    { key: 0, reward: rewards[0], phase: "enter" },
  ]);

  const rewardIndexRef = useRef(0);
  const renderKeyRef = useRef(0);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const schedule = () => {
      const t1 = setTimeout(() => {
        rewardIndexRef.current = (rewardIndexRef.current + 1) % rewards.length;
        renderKeyRef.current += 1;

        const nextItem: DisplayItem = {
          key: renderKeyRef.current,
          reward: rewards[rewardIndexRef.current],
          phase: "enter",
        };

        setItems((prev) => [
          ...prev.map((item) => ({ ...item, phase: "exit" as const })),
          nextItem,
        ]);

        const t2 = setTimeout(() => {
          setItems((prev) => prev.filter((item) => item.phase !== "exit"));
        }, EXIT_DURATION);

        timersRef.current.push(t2);
        schedule();
      }, ENTER_DURATION + PAUSE_DURATION);

      timersRef.current.push(t1);
    };

    schedule();

    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, []);

  return (
    <div className="reward-rail-stage relative flex h-[52px] w-full items-center justify-center lg:h-[68px]">
      {items.map((item) => (
        <div
          key={item.key}
          className={`absolute inset-0 flex items-center justify-center ${
            item.phase === "enter" ? "reward-card-enter" : "reward-card-exit"
          }`}
        >
          <ReferralHeroRewardCard phone={item.reward.phone} amount={item.reward.amount} />
        </div>
      ))}
    </div>
  );
};

export default ReferralHeroRewardCards;

const ReferralHeroRewardCard = ({ phone, amount }: { phone: string; amount: string }) => {
  return (
    <div className="flex w-full items-center justify-center rounded-xl bg-[#18181B99] px-5 py-4 backdrop-blur-xl lg:w-[480px]">
      <div className="text-center text-[10px] font-normal text-white/80 lg:text-sm">
        کاربر با شماره{" "}
        <span dir="ltr" className="text-white">
          {phone}
        </span>{" "}
        لحظاتی پیش <span className="text-success">{amount}</span> پاداش دریافت کرد
      </div>
    </div>
  );
};
