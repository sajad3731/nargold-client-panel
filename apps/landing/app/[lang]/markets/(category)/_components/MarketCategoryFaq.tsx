import { MessageCircleQuestion } from "lucide-react";

import type { Dictionary } from "@nargold/i18n";

import Faq from "@/app/[lang]/_components/faq";

import { fetchFaqs } from "../../_lib/markets-api";

interface FaqProps {
  dictionary: Dictionary;
  category: string;
}

const MarketCategoryFaq = async ({ dictionary, category }: FaqProps) => {
  const faq = await fetchFaqs(`/api/v1/content/categories/${category}/faqs?page=1&page_size=50`);

  const faqList =
    faq?.items?.map((item) => {
      return {
        id: item.coin_faq_uuid,
        question: item.question,
        answer: item.answer,
      };
    }) ?? [];

  return (
    <section className="w-full bg-primary-foreground py-[72px]">
      <div className="mx-auto flex w-full flex-col items-center px-4 lg:max-w-[1072px]">
        <div className="flex items-center gap-x-2">
          <MessageCircleQuestion className="h-5 w-5 text-brand lg:h-6 lg:w-6" />
          <span className="text-xs font-medium text-brand lg:text-sm">سوالات متداول</span>
        </div>
        <h2 className="mt-3 text-center text-xl font-bold text-foreground md:text-3xl lg:mt-6 lg:mb-12">
          پرسش و پاسخ‌های متداول درباره{" "}
          <span className="bg-linear-to-r from-amber-500 to-amber-200 bg-clip-text text-transparent">
            نارگلد؛
          </span>{" "}
        </h2>
        <Faq list={faqList} dictionary={dictionary} isLoading={faqList.length === 0} />
      </div>
    </section>
  );
};

export default MarketCategoryFaq;
