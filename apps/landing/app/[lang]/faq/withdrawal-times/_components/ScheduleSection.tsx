import { CalendarClock, Info } from "lucide-react";

import { Card, cn } from "@nargold/uikit";

import { formatMinutes, scheduleRows } from "./constants";
import { CARD, CONTAINER, ENTER, HEADER_GAP, SECTION_TITLE, SECTION_X, SECTION_Y } from "./layout";

const DAY_MINUTES = 24 * 60;
const axisLabels = [0, 6, 12, 18, 24];

/** 24h track with one marker per cycle. */
const DayTrack = ({ cycles }: { cycles: number[] }) => (
  <div aria-hidden="true">
    <div className="relative h-1 w-full rounded-full bg-muted">
      {cycles.map((time) => (
        <span
          key={time}
          className="absolute top-1/2 size-2.5 -translate-y-1/2 rounded-full bg-brand ring-0 ring-brand/30 transition-[box-shadow] duration-200 group-hover:ring-4 ltr:-translate-x-1/2 rtl:translate-x-1/2"
          style={{ insetInlineStart: `${(time / DAY_MINUTES) * 100}%` }}
        />
      ))}
    </div>
    <div className="mt-2 flex justify-between text-[10px] text-muted-foreground tabular-nums">
      {axisLabels.map((h) => (
        <span key={h}>{h}:00</span>
      ))}
    </div>
  </div>
);

const ScheduleSection = () => {
  return (
    <section className={cn("w-full", SECTION_X, SECTION_Y)}>
      <div className={CONTAINER}>
        <div className="flex items-center gap-2">
          <CalendarClock className="size-6 stroke-1 text-brand" />
          <span className="text-sm font-medium text-brand">ساعت‌های سیکل پایا</span>
        </div>
        <h2 className={cn("mt-3", SECTION_TITLE)}>برداشت پایا چه ساعتی واریز می‌شود؟</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground md:text-base md:leading-7">
          درخواست برداشت شما در اولین سیکل بعد از ثبت ارسال می‌شود.
        </p>

        <Card
          className={cn(
            CARD,
            "divide-y divide-muted overflow-hidden p-0 md:p-0",
            HEADER_GAP,
            ENTER,
          )}
        >
          {scheduleRows.map((row) => (
            <div
              key={row.id}
              className="group grid gap-4 p-5 transition-colors duration-200 hover:bg-muted/30 md:grid-cols-[200px_1fr] md:items-center md:gap-8 md:p-6 lg:grid-cols-[240px_1fr] lg:gap-12"
            >
              <div className="flex flex-col gap-1">
                <h3 className="text-base font-bold text-foreground">{row.title}</h3>
                <p className="text-xs leading-5 text-muted-foreground">{row.caption}</p>
              </div>

              {row.cycles.length > 0 ? (
                <div className="flex flex-col gap-4">
                  <ul className="flex flex-wrap gap-2">
                    {row.cycles.map((time) => (
                      <li
                        key={time}
                        className="rounded-lg bg-muted px-3 py-1.5 text-sm font-bold text-foreground tabular-nums transition-colors duration-200 group-hover:bg-brand/15"
                      >
                        {formatMinutes(time)}
                      </li>
                    ))}
                  </ul>
                  <div className="hidden md:block">
                    <DayTrack cycles={row.cycles} />
                  </div>
                </div>
              ) : (
                <p className="text-sm leading-6 text-muted-foreground">
                  سیکلی اجرا نمی‌شود؛ درخواست‌ها در اولین سیکل روز کاری بعد (۳:۴۵ صبح) ارسال
                  می‌شوند.
                </p>
              )}
            </div>
          ))}
        </Card>

        <p className="mt-4 flex items-start gap-2 text-sm leading-6 text-muted-foreground">
          <Info className="mt-1 size-4 shrink-0" />
          <span>
            پول معمولاً <b className="font-bold text-foreground">۳۰ تا ۴۵ دقیقه</b> بعد از شروع هر
            سیکل در حساب دیده می‌شود؛ مثلاً برای سیکل ۱۰:۴۵، بین ۱۱:۱۵ تا ۱۱:۳۰.
          </span>
        </p>
      </div>
    </section>
  );
};

export default ScheduleSection;
