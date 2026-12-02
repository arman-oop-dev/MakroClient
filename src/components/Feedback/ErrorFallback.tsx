"use client";

import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import Link from "next/link";

import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type ErrorFallbackProps = {
  error?: unknown;
  retry: () => void;
  title?: string;
  description?: string;
};

const getErrorMessage = (error: unknown) => {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  if (typeof error === "string" && error.trim()) {
    return error;
  }

  return "";
};

const ErrorFallback = ({
  error,
  retry,
  title = "Something went wrong",
  description = "An unexpected error occurred while loading this page. You can try again or head back home.",
}: ErrorFallbackProps) => {
  const message = getErrorMessage(error);

  return (
    <main className="flex min-h-[calc(100vh-73px)] items-center justify-center bg-background px-4 py-10 sm:px-6">
      <div className="w-full max-w-md">
        <Card className="gap-0 py-0">
          <CardContent className="px-6 py-8 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10">
              <AlertTriangle
                className="size-6 text-destructive"
                aria-hidden="true"
              />
            </div>
            <p className="mt-4 text-xs font-semibold tracking-[0.18em] text-primary uppercase">
              Error
            </p>
            <h1 className="mt-2 text-xl font-semibold text-foreground">
              {title}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">{description}</p>
            {message && (
              <p className="mt-3 rounded-md border border-border/70 bg-muted/40 px-3 py-2 text-xs break-words text-muted-foreground">
                {message}
              </p>
            )}
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <Button
                type="button"
                size="lg"
                className="w-full gap-2 sm:flex-1"
                onClick={() => retry()}
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                Try again
              </Button>
              <Link
                href="/"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "w-full gap-2 sm:flex-1",
                )}
              >
                <Home className="size-4" aria-hidden="true" />
                Go home
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
};

export default ErrorFallback;
