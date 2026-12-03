const SkeletonBar = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse rounded bg-[#E4EAF1] ${className}`} />
);

const SkeletonCard = ({ fields }: { fields: number }) => (
  <div className="rounded-md border border-[#D5DDE6] bg-white p-4 shadow-[0_1px_2px_rgba(15,42,71,0.06),0_4px_16px_rgba(15,42,71,0.04)]">
    <SkeletonBar className="h-4 w-44" />
    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: fields }).map((_, index) => (
        <div key={index} className="flex flex-col gap-1.5">
          <SkeletonBar className="h-3 w-24" />
          <SkeletonBar className="h-10 w-full" />
        </div>
      ))}
    </div>
  </div>
);

const LoadingEntrySkeleton = () => (
  <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading loading entry">
    {[6, 8, 9, 8, 6].map((fields, index) => (
      <SkeletonCard key={index} fields={fields} />
    ))}
  </div>
);

export default LoadingEntrySkeleton;
