"use client";

import { useEffect } from "react";

import ErrorFallback from "@/components/Feedback/ErrorFallback";

export default function DashboardError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorFallback
      error={error}
      retry={retry}
      title="We couldn't load your dashboard"
      description="Something went wrong while loading this section. Try again, or return home if the problem continues."
    />
  );
}
