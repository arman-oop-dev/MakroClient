import BrowseAdsSkeleton from "@/components/BrowseUI/BrowseAdsSkeleton";

const Loading = () => (
  <main className="bg-background">
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-14">
      <BrowseAdsSkeleton />
    </div>
  </main>
);

export default Loading;
