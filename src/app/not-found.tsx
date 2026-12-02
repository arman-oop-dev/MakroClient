import { Compass, Home, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Page not found | Markro",
  description: "The page you are looking for could not be found.",
};

export default function NotFound() {
  return (
    <main className="flex min-h-[calc(100vh-73px)] items-center justify-center bg-background px-4 py-10 sm:px-6">
      <div className="w-full max-w-md">
        <Card className="gap-0 py-0">
          <CardContent className="px-6 py-8 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10">
              <Compass className="size-6 text-primary" aria-hidden="true" />
            </div>
            <p className="mt-4 text-xs font-semibold tracking-[0.18em] text-primary uppercase">
              404
            </p>
            <h1 className="mt-2 text-xl font-semibold text-foreground">
              Page not found
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              The page you are looking for doesn&apos;t exist or may have been
              moved. Check the URL or explore our rental listings instead.
            </p>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <Link
                href="/"
                className={cn(buttonVariants({ size: "lg" }), "w-full gap-2 sm:flex-1")}
              >
                <Home className="size-4" aria-hidden="true" />
                Go home
              </Link>
              <Link
                href="/browse-ads"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "w-full gap-2 sm:flex-1",
                )}
              >
                <Search className="size-4" aria-hidden="true" />
                Browse ads
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
