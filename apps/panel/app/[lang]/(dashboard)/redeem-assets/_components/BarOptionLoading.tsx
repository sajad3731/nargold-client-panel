import { Skeleton } from "@nargold/uikit";

const BarOptionLoading = () => {
  return (
    <div className="flex w-full justify-between gap-x-2 border-b border-muted py-4 last:border-none">
      <div>
        <Skeleton className="h-5 w-32 rounded-full" />
        <Skeleton className="mt-2 h-4 w-34 rounded-full" />
        <Skeleton className="mt-4 h-9 w-20" />
      </div>
      <Skeleton className="h-[72px] w-[72px] rounded-lg" />
    </div>
  );
};

export default BarOptionLoading;
