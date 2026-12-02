"use client";

import { useEffect } from "react";

import ErrorFallback from "@/components/Feedback/ErrorFallback";

export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return <ErrorFallback error={error} retry={retry} />;
}
