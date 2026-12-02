import AdDetailsSkeleton from "@/components/BrowseUI/AdDetailsSkeleton";

const Loading = () => (
  <main className="bg-background">
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <AdDetailsSkeleton />
    </div>
  </main>
);

export default Loading;
