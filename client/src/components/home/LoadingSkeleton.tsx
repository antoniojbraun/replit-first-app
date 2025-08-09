export default function LoadingSkeleton() {
  return (
    <div className="min-h-screen flex flex-col bg-neutral-50 dark:bg-neutral-900 px-4 pb-20">
      {/* Hero Skeleton */}
      <div className="text-center mb-8 pt-8">
        <div className="w-20 h-20 bg-neutral-200 dark:bg-neutral-700 rounded-full mx-auto mb-6 animate-pulse"></div>
        <div className="h-7 bg-neutral-200 dark:bg-neutral-700 rounded-xl mb-2 max-w-60 mx-auto animate-pulse"></div>
        <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded-xl max-w-48 mx-auto animate-pulse"></div>
      </div>

      {/* Cards Skeleton */}
      <div className="space-y-6">
        {[1, 2, 3].map((index) => (
          <div 
            key={index}
            className="rounded-2xl bg-white dark:bg-neutral-800 shadow-lg p-4 md:p-6"
          >
            <div className="space-y-4">
              <div className="h-5 bg-neutral-200 dark:bg-neutral-700 rounded-xl w-1/3 animate-pulse"></div>
              <div className="space-y-2">
                <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded-xl animate-pulse"></div>
                <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded-xl w-2/3 animate-pulse"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}