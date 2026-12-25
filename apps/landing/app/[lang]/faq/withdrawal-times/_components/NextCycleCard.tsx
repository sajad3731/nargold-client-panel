"use client";

import { useEffect, useState } from "react";
import { Clock3 } from "lucide-react";

import { Card, cn, Skeleton } from "@nargold/uikit";

import {
  ARRIVAL_MAX_DELAY,
  ARRIVAL_MIN_DELAY,
  CYCLES_BY_WEEKDAY,
  formatMinutes,
  WEEKDAY_NAMES,
} from "./constants";
import { CARD } from "./layout";

const WEEKDAY_INDEX: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

const tehranFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Tehran",
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Current weekday + minutes-from-midnight in Tehran, whatever the viewer's zone. */
function tehranNow() {
  const parts = tehranFormatter.formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    weekday: WEEKDAY_INDEX[get("weekday")] ?? 0,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

interface NextCycle {
  dayOffset: number;
  weekday: number;
  time: number;
  minutesLeft: number;
  /** Current Tehran time, minutes from midnight. */
  now: number;
  /** 0–1, how much of the wait since the previous cycle has passed. */
  progress: number;
}

/** Minutes since the most recent cycle started (looking back up to a week). */
function minutesSincePreviousCycle(weekday: number, minutes: number): number {
  for (let offset = 0; offset < 8; offset++) {
    const day = (weekday - offset + 7) % 7;
    const past = (CYCLES_BY_WEEKDAY[day] ?? []).filter((time) => offset > 0 || time <= minutes);
    const last = past.at(-1);
    if (last !== undefined) return offset * 1440 + minutes - last;
  }
  return 0;
}

function findNextCycle(): NextCycle | null {
  const { weekday, minutes } = tehranNow();
  for (let offset = 0; offset < 8; offset++) {
    const day = (weekday + offset) % 7;
    const next = CYCLES_BY_WEEKDAY[day]?.find((time) => offset > 0 || time > minutes);
    if (next !== undefined) {
      const minutesLeft = offset * 1440 + next - minutes;
      const elapsed = minutesSincePreviousCycle(weekday, minutes);
      return {
        dayOffset: offset,
        weekday: day,
        time: next,
        minutesLeft,
        now: minutes,
        progress: elapsed / (elapsed + minutesLeft),
      };
    }
  }
  return null;
}

const dayLabel = ({ dayOffset, weekday }: NextCycle) => {
  if (dayOffset === 0) return "امروز";
  if (dayOffset === 1) return "فردا";
  return WEEKDAY_NAMES[weekday];
};

const formatCountdown = (minutesLeft: number) => {
  const h = Math.floor(minutesLeft / 60);
  const m = minutesLeft % 60;
  if (h === 0) return `${m} دقیقه`;
  if (m === 0) return `${h} ساعت`;
  return `${h} ساعت و ${m} دقیقه`;
};

/**
 * Phones and the desktop column stack the headline over the steps; on tablets
 * the card spans the full row, so the two sit side by side.
 */
const BODY =
  "flex flex-col gap-6 md:flex-row md:items-center md:gap-10 lg:flex-col lg:items-stretch lg:gap-6";

const Headline = ({ cycle }: { cycle: NextCycle }) => (
  <div className="flex shrink-0 flex-col gap-1">
    <div className="flex items-baseline gap-2">
      {/* Keyed on the time so a new cycle fades in instead of snapping. */}
      <span
        key={cycle.time}
        className="text-5xl leading-14 font-black tracking-tight text-foreground tabular-nums motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in"
      >
        {formatMinutes(cycle.time)}
      </span>
      <span className="text-sm font-bold text-muted-foreground">{dayLabel(cycle)}</span>
    </div>
    <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
      <Clock3 className="size-4 shrink-0" />
      <span>
        حدود <b className="font-bold text-foreground">{formatCountdown(cycle.minutesLeft)}</b> دیگر
      </span>
    </p>
  </div>
);

/** Now → cycle sends → money lands. The first segment fills as the cycle approaches. */
const Steps = ({ cycle }: { cycle: NextCycle }) => {
  const steps = [
    {
      id: "now",
      label: "درخواست برداشت",
      value: formatMinutes(cycle.now),
      dot: "bg-muted-foreground",
    },
    {
      id: "send",
      label: "ارسال پایا",
      value: formatMinutes(cycle.time),
      dot: "bg-brand ring-4 ring-brand/20",
    },
    {
      id: "arrive",
      label: "واریز به حساب",
      value: `${formatMinutes(cycle.time + ARRIVAL_MIN_DELAY)} تا ${formatMinutes(cycle.time + ARRIVAL_MAX_DELAY)}`,
      dot: "border-2 border-brand bg-primary-foreground",
    },
  ];

  return (
    <div className="relative w-full">
      {/* Segment lines sit between dot centers (1/6 → 1/2 → 5/6 of the width). */}
      <div
        role="progressbar"
        aria-label="زمان باقی‌مانده تا سیکل بعدی"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(cycle.progress * 100)}
        className="absolute top-[5px] h-0.5 w-1/3 overflow-hidden rounded-full bg-muted"
        style={{ insetInlineStart: "16.667%" }}
      >
        <div
          className="h-full w-full bg-brand transition-transform duration-700 ease-out ltr:origin-left rtl:origin-right"
          style={{ transform: `scaleX(${cycle.progress})` }}
        />
      </div>
      <div
        aria-hidden="true"
        className="absolute top-[5px] h-0.5 w-1/3 border-t-2 border-dashed border-brand/40"
        style={{ insetInlineStart: "50%" }}
      />
      <ol className="relative grid grid-cols-3">
        {steps.map((step) => (
          <li key={step.id} className="flex flex-col items-center gap-2 text-center">
            <span className={cn("size-3 rounded-full", step.dot)} />
            <span className="flex flex-col gap-0.5">
              <span className="text-xs text-muted-foreground">{step.label}</span>
              <span className="text-sm font-bold text-foreground tabular-nums">{step.value}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
};

const CycleSkeleton = () => (
  <div className={BODY}>
    <div className="flex flex-col gap-2">
      <Skeleton className="h-14 w-40" />
      <Skeleton className="h-4 w-36" />
    </div>
    <Skeleton className="h-14 w-full" />
  </div>
);

const NextCycleCard = ({ className }: { className?: string }) => {
  // `undefined` until mounted: the countdown depends on the viewer's clock, so it
  // is computed on the client only to keep SSR markup deterministic.
  const [cycle, setCycle] = useState<NextCycle | null | undefined>(undefined);

  useEffect(() => {
    const update = () => setCycle(findNextCycle());
    update();
    const timer = setInterval(update, 30_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <Card
      aria-live="polite"
      className={cn(
        "flex flex-col gap-5 transition-shadow duration-300 hover:shadow-[0_12px_40px_-20px] hover:shadow-brand/60",
        CARD,
        "border-brand/50 bg-linear-to-b from-brand/10 to-primary-foreground to-60%",
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-60 motion-reduce:hidden" />
          <span className="relative inline-flex size-2 rounded-full bg-brand" />
        </span>
        <span className="text-sm font-bold text-foreground">سیکل بعدی پایا</span>
      </div>

      {cycle === undefined && <CycleSkeleton />}
      {cycle && (
        <div className={BODY}>
          <Headline cycle={cycle} />
          <Steps cycle={cycle} />
        </div>
      )}

      <p className="mt-auto text-xs text-muted-foreground">
        تعطیلات رسمی در این محاسبه لحاظ نشده است.
      </p>
    </Card>
  );
};

export default NextCycleCard;
