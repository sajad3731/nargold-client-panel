"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";

import { SENTRY_ENABLED } from "../sentry.enabled";
import Error500Page from "./[lang]/_components/error-500";

interface GlobalErrorProps {
  error: Error & { digest?: string };
}

export default function GlobalError({ error }: GlobalErrorProps) {
  useEffect(() => {
    if (SENTRY_ENABLED) {
      Sentry.captureException(error);
    }
  }, [error]);

  return (
    <html lang="fa">
      <body>
        <Error500Page />
      </body>
    </html>
  );
}
