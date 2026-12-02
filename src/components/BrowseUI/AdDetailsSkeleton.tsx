import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const BreadcrumbSkeleton = () => (
  <div className="mb-6 flex items-center gap-2">
    <Skeleton className="h-4 w-14" />
    <Skeleton className="size-3" />
    <Skeleton className="h-4 w-20" />
    <Skeleton className="size-3" />
    <Skeleton className="h-4 w-24" />
  </div>
);

const AdDetailsSkeleton = () => (
  <div>
    <BreadcrumbSkeleton />
    <Card className="gap-0 overflow-hidden py-0">
      <CardContent className="grid gap-8 px-4 py-5 sm:px-6 md:grid-cols-2 md:gap-12 lg:px-10 lg:py-8">
        <Skeleton className="aspect-[4/3] w-full rounded-2xl sm:aspect-[16/10]" />
        <div>
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="mt-3 h-4 w-32" />
          <Skeleton className="mt-6 h-9 w-40" />
          <Skeleton className="mt-6 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-2/3" />
          <Skeleton className="mt-6 h-20 w-full rounded-2xl" />
        </div>
      </CardContent>
    </Card>
  </div>
);

export default AdDetailsSkeleton;
