import { BadgeQuestionMark } from "lucide-react";

import { cn } from "@nargold/uikit";

import Faq from "../../../_components/faq";
import { faqData } from "./constants";
import { CONTAINER, HEADER_GAP, SECTION_TITLE, SECTION_X, SECTION_Y } from "./layout";

const WithdrawalTimesFaq = () => {
  return (
    <section id="faq" className={cn("w-full bg-primary-foreground", SECTION_X, SECTION_Y)}>
      <div className={cn("flex flex-col items-center", CONTAINER)}>
        <div className="flex items-center gap-2">
          <BadgeQuestionMark className="size-6 stroke-1 text-brand" />
          <span className="text-sm font-medium text-brand">سوالات متداول</span>
        </div>
        <h2 className={cn("mt-3 text-center", SECTION_TITLE)}>
          پرسش‌های متداول{" "}
          <span className="bg-linear-to-r from-amber-500 to-amber-200 bg-clip-text text-transparent">
            برداشت
          </span>
        </h2>

        {/* Capped width keeps questions and answers at a readable line length on desktop. */}
        <div className={cn("w-full max-w-[800px]", HEADER_GAP)}>
          <Faq list={faqData} />
        </div>

        {/*
          Radix unmounts collapsed answers, so keep a copy of every Q&A in the
          server HTML; the FAQPage JSON-LD must match content on the page.
        */}
        <dl className="sr-only">
          {faqData.map((item) => (
            <div key={item.id}>
              <dt>{item.question}</dt>
              <dd>{item.answer}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default WithdrawalTimesFaq;
