"use client";

import dynamic from "next/dynamic";

import { SectionSkeleton } from "../section-skeleton";

/** Client-only chart section — `ssr: false` must live in a Client Component (Next 16). */
export const PriceSectionLazy = dynamic(() => import("./PriceSection"), {
  ssr: false,
  loading: () => <SectionSkeleton className="mx-auto my-12 h-96 w-full lg:max-w-[1072px]" />,
});
