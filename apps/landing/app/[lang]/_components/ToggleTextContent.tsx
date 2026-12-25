"use client";

import { useState, type ReactNode } from "react";

import { Button, ChevronDown, Skeleton } from "@nargold/uikit";

const contentClassName =
  "relative z-1 [&_p]:text-xs [&_li]:text-xs [&_li]:mb-1 lg:[&_p]:text-sm lg:[&_li]:text-sm [&_p]:leading-relaxed [&_p]:text-muted-foreground [&_li]:text-muted-foreground [&_p]:mb-2 [&_ul]:mb-2 [&_ol]:mb-2 lg:[&_p]:font-medium [&_p]:whitespace-pre-line text-start! [&_h1]:text-2xl [&_h1]:text-muted-foreground [&_h1]:font-bold [&_h1]:mb-3 [&_h1]:mt-6 [&_h2]:text-muted-foreground [&_h2]:text-lg [&_h2]:font-bold [&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:text-muted-foreground [&_h2]:text-lg [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-bold [&_h3]:my-4 pb-40 lg:pb-[140px] [&_ul]:list-disc [&_ul]:list-inside [&_ol]:list-decimal [&_ol]:list-inside [&_h]:mt-4";

interface Props {
  children?: ReactNode;
  classNames?: {
    section?: string;
    container?: string;
    shadow?: string;
  };
  isLoading?: boolean;
}

const ToggleTextContent = ({ children, classNames, isLoading = false }: Props) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <section className={`relative w-full pt-8 lg:pt-[54px] ${classNames?.section}`}>
      <div
        className={`mx-auto w-full overflow-y-hidden px-4 transition-all duration-300 lg:max-w-[1072px] ${isExpanded ? "max-h-[10000px]" : "max-h-[220px] lg:max-h-[250px]"} ${classNames?.container}`}
      >
        {isLoading && <Skeleton className="h-[220x] w-full lg:h-[250px]" />}
        {!isLoading && (
          <div dir="rtl" className={contentClassName}>
            {children}
          </div>
        )}
      </div>
      <div
        className={`h-30 w-full lg:h-[180px] ${!isExpanded ? "max-h-[180px]" : "max-h-20"} absolute bottom-0 left-0 z-2 flex items-center justify-center bg-linear-to-b from-transparent via-background/90 to-background ${classNames?.shadow}`}
      >
        <Button
          variant="ghost"
          className="absolute bottom-8"
          onClick={() => {
            setIsExpanded((oldState) => !oldState);
          }}
          disabled={isLoading}
        >
          {isExpanded ? "مشاهده کمتر" : " مشاهده بیشتر"}{" "}
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-300 ${!isExpanded ? "" : "rotate-180"}`}
          />
        </Button>
      </div>
    </section>
  );
};

export default ToggleTextContent;
