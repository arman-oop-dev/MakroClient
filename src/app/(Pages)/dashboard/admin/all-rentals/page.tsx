import { Suspense } from "react";

import AllRentals from "@/components/DashboardUI/Admin/AllRentals";

const Page = () => {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          All Rentals
        </h1>
        <p className="text-sm text-muted-foreground">
          Review every rental booking and its payment status.
        </p>
      </div>

      <Suspense
        fallback={<div className="h-64 w-full rounded-2xl bg-muted/40" />}
      >
        <AllRentals />
      </Suspense>
    </section>
  );
};

export default Page;
