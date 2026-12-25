import type { Metadata } from "next";

import { defaultLocale } from "@nargold/i18n";

import { getDictionary } from "../../i18n";
import Error404Page from "./_components/error-404";

export async function generateStaticParams() {
  return [{ lang: defaultLocale }];
}

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary(defaultLocale, ["common", "landing"]);
  const errors = dict.errors as Record<string, string> | undefined;
  const app = dict.app as Record<string, string> | undefined;

  return {
    title: `${errors?.notFound || "Page not found"} | ${app?.name || "Nargold"}`,
    description: errors?.notFound || "The page you are looking for could not be found.",
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function NotFound() {
  return <Error404Page />;
}
