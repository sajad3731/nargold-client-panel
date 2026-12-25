import type { Dictionary } from "@nargold/i18n";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Skeleton,
} from "@nargold/uikit";

interface FaqProps {
  dictionary?: Dictionary;
  list: { question: string; answer: string; id: string }[];
  isLoading?: boolean;
}

const Faq = ({ list, isLoading = false }: FaqProps) => {
  return (
    <div className="w-full">
      {isLoading ? (
        <Loading />
      ) : (
        <Accordion type="single" collapsible className="mt-2 w-full">
          {list.map((item) => (
            <AccordionItem
              key={item.id}
              value={item.id}
              className="border-b border-border px-4 py-3 lg:p-4 dark:border-muted"
            >
              <AccordionTrigger className="no-underline!">
                <h3 className="text-sm font-medium text-foreground no-underline! lg:text-base">
                  {item.question}
                </h3>
              </AccordionTrigger>
              <AccordionContent>
                <p className="text-xs font-normal text-muted-foreground lg:text-sm">
                  {item.answer}
                </p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </div>
  );
};

export default Faq;

const Loading = () => {
  return (
    <div className="w-full">
      <div className="mt-2 grid w-full grid-cols-1 gap-2 md:grid-cols-2">
        {[1, 2, 3, 4, 5].map((item) => (
          <Skeleton key={item} className="h-12 w-full rounded-lg" />
        ))}
      </div>
    </div>
  );
};
