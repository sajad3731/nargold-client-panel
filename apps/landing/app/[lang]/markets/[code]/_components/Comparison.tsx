import React from "react";
import { CircleCheck, CircleX } from "lucide-react";

const comparisonList = [
  {
    id: "1",
    title: "کارمزد کمتر",
    inPhysicalCoin: false,
  },
  {
    id: "2",
    title: "حباب قیمت کمتر",
    inPhysicalCoin: false,
  },
  {
    id: "3",
    title: "سرمایه‌گذاری با مبالغ خرد",
    inPhysicalCoin: false,
  },
  {
    id: "4",
    title: "امکان معامله ۲۴ ساعته",
    inPhysicalCoin: false,
  },
  {
    id: "5",
    title: "قابلیت نقدشوندگی بالا",
    inPhysicalCoin: true,
  },
];

const Comparison = () => {
  return (
    <section className="w-full bg-primary-foreground py-10 lg:bg-background">
      <div className="mx-auto w-full lg:max-w-[1072px] lg:px-4">
        <h2 className="text-center text-base font-bold text-foreground">
          مقایسه خرید و فروش طلا و نقره‌ی آبشده‌ی آنلاین با سکه
        </h2>
        <div className="mt-4 w-full rounded-3xl bg-primary-foreground p-6">
          {/* ----header--------- */}
          <div className="flex w-full items-center gap-x-3 py-2">
            <div className="flex-1" />
            <div className="flex-1 text-center text-xs font-medium text-muted-foreground lg:text-sm">
              خرید سکه
            </div>
            <div className="hidden flex-1 text-center text-xs font-medium text-muted-foreground lg:inline-block lg:text-sm">
              آبشده‌ی آنلاین در{" "}
              <span className="bg-linear-to-r from-amber-500 to-brand bg-clip-text font-bold text-transparent">
                نارگلد
              </span>
            </div>
            <div className="flex-1 text-center text-xs font-medium text-muted-foreground lg:hidden">
              خرید از
              <span className="bg-linear-to-r from-amber-500 to-brand bg-clip-text font-bold text-transparent">
                نارگلد
              </span>
            </div>
          </div>
          {/* ----body--------- */}
          <div className="w-full">
            {comparisonList.map((item) => (
              <div
                key={item.id}
                className="flex w-full items-center gap-x-3 border-b border-border py-4 last:border-none"
              >
                <div className="flex-1 text-xs font-bold text-foreground">{item.title}</div>
                <div className="flex flex-1 items-center justify-center">
                  {!item.inPhysicalCoin ? (
                    <CircleX className="h-6 w-6 text-destructive" />
                  ) : (
                    <CircleCheck className="h-6 w-6 text-success" />
                  )}
                </div>
                <div className="flex flex-1 items-center justify-center">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-linear-to-l from-amber-500 to-amber-200 lg:h-10 lg:w-10 lg:rounded-xl">
                    <CircleCheck className="h-6 w-6 text-amber-800" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Comparison;
