import {
  Banknote,
  Coins,
  CopyCheck,
  Handshake,
  ShieldCheck,
  SquareCheck,
  Vault,
} from "lucide-react";

import { ThemedImage } from "../../_components/themed-image";

const list = [
  {
    id: 1,
    title: "شفافیت",
    description: "روشن بودن اطلاعات و فرآیندها را پایه اعتماد کاربران می‌دانیم.",
    icon: <CopyCheck className="h-8 w-8 text-brand" />,
  },
  {
    id: 2,
    title: "",
    description: "",
    icon: "",
  },
  {
    id: 3,
    title: "نقدشوندگی",
    description: "مدیریت، خرید و فروش دارایی‌ها را ساده و در دسترس نگه می‌داریم.",
    icon: <Banknote className="h-8 w-8 text-brand" />,
  },
  {
    id: 4,
    title: "اعتمادپذیری",
    description: "اعتماد کاربران خود را ارزشمندترین سرمایه خود می‌دانیم.",
    icon: <Handshake className="h-8 w-8 text-brand" />,
  },
  {
    id: 5,
    title: "امنیت",
    description: "امنیت دارایی و اطلاعات کاربران را در اولویت قرار می‌دهیم.",
    icon: <ShieldCheck className="h-8 w-8 text-brand" />,
  },
  {
    id: 6,
    title: "اصالت",
    description: "دارایی‌ها با پشتوانه واقعی ارائه و بر پایه دقت و اطمینان عرضه می‌شوند.",
    icon: <Vault className="h-8 w-8 text-brand" />,
  },
  {
    id: 7,
    title: "دسترس‌پذیری",
    description: "مسیر سرمایه‌گذاری روی طلا و نقره را برای همه هموارتر می‌کنیم.",
    icon: <Coins className="h-8 w-8 text-brand" />,
  },
  {
    id: 8,
    title: "",
    description: "",
    icon: "",
  },
];

const Principles = () => {
  return (
    <section className="w-full py-12 lg:pt-[68px] lg:pb-[120px]">
      <div className="mx-auto w-full px-4 lg:max-w-[1072px]">
        <div className="flex items-center gap-x-2">
          <SquareCheck className="h-5 w-5 text-brand lg:h-6 lg:w-6" />
          <span className="text-xs font-medium text-brand lg:text-sm">استانداردهای نارگلد</span>
        </div>
        <h2 className="mt-3 text-xl font-bold text-foreground lg:mt-6 lg:text-3xl">
          اصولی که بر پایه آن ساخته شده‌ایم
        </h2>
        <div className="mt-10 flex w-full flex-col gap-2 lg:mt-16 lg:grid lg:grid-cols-4 lg:grid-rows-2 lg:gap-3">
          {list.map((item) => (
            <div
              key={item.id}
              className={`${[2, 8].includes(item.id) ? "hidden lg:block" : "border border-border dark:border-muted"} rounded-xl p-5`}
            >
              {![2, 8].includes(item.id) && (
                <div className="flex w-full gap-x-4 lg:block">
                  {item.icon}
                  <div>
                    <h3 className="text-base font-medium text-primary lg:mt-7 lg:text-lg">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm font-medium text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </div>
              )}
              {item.id === 8 && (
                <div className="flex h-full w-full items-center justify-center">
                  <ThemedImage
                    width={216}
                    height={173}
                    alt="home-about-principles-image"
                    src="/assets/images/about/home-about-principles.png"
                    className="h-auto w-full"
                    style={{ height: "auto" }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
        <ThemedImage
          width={216}
          height={96}
          alt="home-about-principles-image"
          src="/assets/images/about/home-about-principles-mobile.png"
          className="mx-auto mt-5 h-auto w-full max-w-[216px] lg:hidden"
          style={{ height: "auto" }}
        />
      </div>
    </section>
  );
};

export default Principles;
