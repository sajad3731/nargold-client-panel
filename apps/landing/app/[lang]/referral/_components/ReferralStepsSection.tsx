import type { ForwardRefExoticComponent, RefAttributes } from "react";
import { Coins, Link, UserPlus, type LucideProps } from "lucide-react";

interface ReferralStep {
  id: number;
  title: string;
  description: string;
  icon: ForwardRefExoticComponent<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>>;
}

const referralSteps: ReferralStep[] = [
  {
    id: 1,
    title: "گام اول: دریافت لینک دعوت",
    description: "لینک دعوت اختصاصی خود را از صفحه «دعوت از دوستان» در داشبورد دریافت کنید.",
    icon: Link,
  },
  {
    id: 2,
    title: "گام دوم: دعوت از دوستان",
    description: "با اشتراک‌گذاری لینک دعوت خود با دوستان‌تان آن‌ها را به نارگلد دعوت کنید.",
    icon: UserPlus,
  },
  {
    id: 3,
    title: "گام سوم: کسب درآمد",
    description: "با هر معامله دوستان‌تان، تا 30 درصد کارمزد آن‌ها به شما تعلق می‌گیرد.",
    icon: Coins,
  },
];

const ReferralStepsSection = () => {
  return (
    <div className="w-full px-4 py-12 lg:py-[68px]">
      <div className="mx-auto w-full lg:max-w-[1072px] lg:px-4">
        <div className="flex items-center gap-x-2.5">
          <TitleIcon />
          <div className="text-sm font-medium text-brand">مراحل کسب درآمد</div>
        </div>

        <div className="mt-3 text-xl font-bold text-foreground lg:mt-6 lg:text-3xl">
          چگونه با دعوت دوستان درآمد کسب کنیم؟
        </div>

        <div className="mt-8 flex w-full flex-col items-start gap-x-6 gap-y-3 lg:mt-12 lg:flex-row">
          {referralSteps.map((item) => (
            <ReferralStepCard key={item.id} info={item} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ReferralStepsSection;

//todo-uikit
const TitleIcon = () => {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M9 19C9 20.6569 7.65685 22 6 22C4.34315 22 3 20.6569 3 19C3 17.3431 4.34315 16 6 16C7.65685 16 9 17.3431 9 19ZM9 19H17.5C18.4283 19 19.3185 18.6313 19.9749 17.9749C20.6313 17.3185 21 16.4283 21 15.5C21 14.5717 20.6313 13.6815 19.9749 13.0251C19.3185 12.3687 18.4283 12 17.5 12H6.5C5.57174 12 4.6815 11.6313 4.02513 10.9749C3.36875 10.3185 3 9.42826 3 8.5C3 7.57174 3.36875 6.6815 4.02513 6.02513C4.6815 5.36875 5.57174 5 6.5 5H15M15 5C15 6.65685 16.3431 8 18 8C19.6569 8 21 6.65685 21 5C21 3.34315 19.6569 2 18 2C16.3431 2 15 3.34315 15 5Z"
        stroke="#FCD434"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

const ReferralStepCard = ({ info }: { info: ReferralStep }) => {
  const Icon = info.icon;

  return (
    <div className="group relative flex w-full items-end overflow-hidden rounded-2xl bg-[#F4F4F5B2] p-6 transition-colors duration-300 hover:bg-zinc-100 lg:h-[378px] lg:flex-1 lg:pb-10 dark:bg-[#18181B66] hover:dark:bg-[#18181BCC]">
      <Icon className="absolute -bottom-32 -left-28 h-[350px] w-[350px] stroke-[1.5] text-zinc-200! opacity-30 transition-opacity group-hover:opacity-20 lg:-bottom-10 dark:text-zinc-700! dark:opacity-10 group-hover:dark:opacity-20" />
      <div className="relative z-2 flex w-full flex-col">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-stone-200 bg-background transition-colors duration-300 group-hover:border-transparent group-hover:bg-brand lg:h-14 lg:w-14 dark:border-stone-900 group-hover:dark:border-transparent">
          <Icon className="h-6 w-6 stroke-1 text-brand transition-colors duration-300 group-hover:text-background lg:h-8 lg:w-8" />
        </div>
        <div className="mt-6 text-base font-medium text-primary transition-colors duration-300 group-hover:text-brand lg:text-lg">
          {info.title}
        </div>
        <div className="mt-2 max-w-68 text-xs font-normal text-muted-foreground transition-colors duration-300 group-hover:text-foreground lg:max-w-full lg:text-sm">
          {info.description}
        </div>
      </div>
    </div>
  );
};
