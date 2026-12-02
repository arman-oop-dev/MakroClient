import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const BrowseAdsSkeleton = () => (
  <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-8">
    <Card className="gap-0 py-0">
      <CardContent className="space-y-5 px-5 py-5">
        <Skeleton className="h-8 w-24" />
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="space-y-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-9 w-full" />
          </div>
        ))}
        <Skeleton className="h-9 w-full" />
      </CardContent>
    </Card>

    <div>
      <Skeleton className="mb-5 h-4 w-24" />
      <div className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Card key={index} className="gap-0 overflow-hidden py-0">
            <Skeleton className="aspect-[4/3] w-full rounded-none" />
            <CardContent className="px-4 py-4">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="mt-2 h-4 w-3/4" />
              <Skeleton className="mt-3 h-3 w-1/2" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  </div>
);

export default BrowseAdsSkeleton;
