import Link from "next/link";
import { Banknote, ChevronLeft } from "lucide-react";

import { useApiRouterTypeFIATSearchFiatDepositsNormalized } from "@nargold/data";
import { Skeleton } from "@nargold/uikit";
import { decimalize } from "@nargold/utils";

import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";

interface Props {
  /** Toman value of the user's cash (TMN) account, already normalized. */
  valueInTmn?: string | number;
  isLoading?: boolean;
}

const TmnBalance = ({ valueInTmn, isLoading = false }: Props) => {
  const { userUuid } = useProfileUser();
  const depositsQuery = useApiRouterTypeFIATSearchFiatDepositsNormalized(
    userUuid,
    { page_size: 1 },
    { query: { enabled: !!userUuid } },
  );

  const total = depositsQuery.data?.data.total_count ?? 0;

  if (isLoading || depositsQuery.isLoading) {
    return <Loading />;
  }

  return (
    <Link
      href={decimalize(valueInTmn).isZero() ? "/deposit/fiat" : "/wallet"}
      className="flex w-full items-center justify-between rounded-2xl border border-muted/40 bg-primary-foreground p-4 lg:border-none lg:bg-card"
    >
      <div className="flex items-center gap-x-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full border border-border">
          <Banknote className="h-5 w-5 stroke-1 text-muted-foreground" />
        </div>
        <div>
          <div className="text-xs leading-4 font-normal text-muted-foreground">
            {decimalize(valueInTmn).isZero() ? "هنوز موجودی نداری!" : "موجودی تومانی"}
          </div>
          {decimalize(valueInTmn).isZero() ? (
            <div className="mt-1 text-sm font-medium text-primary">
              {total === 0 ? "اولین واریز تومانی را انجام بده" : "موجودیت رو افزایش بده"}
            </div>
          ) : (
            <div className="mt-1 flex items-center gap-x-1 leading-4">
              <StatefulText className="text-sm font-medium text-primary">{valueInTmn}</StatefulText>
              <span className="text-[10px] font-medium text-primary">تومان</span>
            </div>
          )}
        </div>
      </div>
      <ChevronLeft className="h-5 w-5 text-muted-foreground" />
    </Link>
  );
};

export default TmnBalance;

const Loading = () => {
  return (
    <div className="flex w-full items-center justify-between rounded-2xl border border-muted/40 bg-primary-foreground p-4 lg:border-none lg:bg-card">
      <div className="flex items-center gap-x-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full border border-border">
          <Skeleton className="h-9 w-9 rounded-full" />
        </div>
        <div>
          <Skeleton className="h-4 w-13 rounded-full" />
          <Skeleton className="mt-1 h-4 w-14 rounded-full" />
        </div>
      </div>
      <Skeleton className="h-5 w-5 rounded-full" />
    </div>
  );
};
