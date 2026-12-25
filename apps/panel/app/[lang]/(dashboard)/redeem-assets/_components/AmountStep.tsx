import { useEffect, useState } from "react";

import {
  CurrencyType,
  getDeliverySearchProductsQueryKey,
  useDeliverySearchProductsNormalized,
  useLedgerListUserAccountsNormalized,
} from "@nargold/data";
import { ArrowDownNarrowWide, Button, GoldsIcon, pressable, X } from "@nargold/uikit";

import { ApiError } from "@/components/api-error";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";

import BarOption from "./BarOption";
import BarOptionLoading from "./BarOptionLoading";
import { useRedeemStore } from "./store";

type SortType = "ASCENDING" | "DESCENDING";

const AmountStep = () => {
  const [sortType, setSortType] = useState<SortType>("ASCENDING");
  const [isSortModalOpen, setIsSortModalOpen] = useState(false);
  const { line, selectedBarList, setUserBalance } = useRedeemStore();
  const { userUuid } = useProfileUser();

  const { data: accounts } = useLedgerListUserAccountsNormalized(userUuid, undefined, {
    query: { enabled: !!userUuid },
  });

  const closeSortModal = () => {
    setIsSortModalOpen(false);
  };

  const changeSort = (type: SortType) => {
    setSortType(type);
    closeSortModal();
  };

  const {
    data: barList,
    isLoading: isBarListLoading,
    isError: isBarListError,
    refetch: refetchBarList,
  } = useDeliverySearchProductsNormalized(
    userUuid,
    line?.category_uuid ?? "",
    { sort_field: "nominal_weight_grams", sort_order: sortType },
    {
      query: {
        enabled: !!userUuid && !!line?.category_uuid,
        queryKey: getDeliverySearchProductsQueryKey(userUuid, line?.category_uuid ?? "", {
          sort_field: "nominal_weight_grams",
          sort_order: sortType,
        }),
      },
    },
  );

  const userAssetBalance =
    line?.metal_type === "SILVER"
      ? accounts?.data.accounts?.find((item) => item.currency.code === CurrencyType.SILVER999)
          ?.available
      : accounts?.data.accounts?.find((item) => item.currency.code === CurrencyType.GOLD18)
          ?.available;

  useEffect(() => {
    if (userAssetBalance) {
      setUserBalance(userAssetBalance);
    }
  }, [userAssetBalance, setUserBalance]);

  return (
    <>
      <div className="relative z-1 w-full">
        {/* --user-asset-balance-------- */}
        <div className="flex w-full items-center justify-between rounded-lg bg-primary-foreground px-4 py-2">
          <div className="flex items-center gap-x-2">
            <GoldsIcon
              className={`h-5! w-5! ${line?.metal_type === "SILVER" ? "text-neutral-400" : "text-brand"}`}
            />
            <div className="text-xs font-normal text-muted-foreground">
              موجودی صندوق {line?.metal_type === "GOLD" ? "طلا" : "نقره"}ی شما
            </div>
          </div>
          <div className="flex items-center gap-x-1">
            <StatefulText className="text-base font-bold text-foreground">
              {userAssetBalance ?? 0}
            </StatefulText>
            <div className="text-xs font-medium text-muted-foreground">گرم</div>
          </div>
        </div>

        {/* ----title-&-filter------- */}
        <div className="mt-5 text-lg font-bold text-foreground">انتخاب {line?.title}</div>

        <div className="mt-2 flex w-full items-center justify-between">
          <div className="text-xs font-medium text-muted-foreground">
            مقدار {line?.title} را انتخاب کنید
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="p-0! text-muted-foreground hover:bg-transparent"
            onClick={() => setIsSortModalOpen(true)}
          >
            <ArrowDownNarrowWide className="h-4 w-4" />
            {sortType === "ASCENDING" ? "ارزان‌ترین" : "گران‌ترین"}
          </Button>
        </div>

        {/* -----options--------------- */}
        {!isBarListError ? (
          <div
            className={`custom-scroll mt-5 w-full lg:h-[calc(100dvh-450px)] lg:overflow-y-auto ${selectedBarList.length > 0 ? "pb-20 lg:pb-14" : ""}`}
          >
            {!isBarListLoading ? (
              <div className="w-full px-1">
                {barList?.data.items.map((item) => (
                  <BarOption key={item.physical_product_uuid} info={item} />
                ))}
              </div>
            ) : (
              <div className="w-full px-1">
                {[1, 2, 3].map((item) => (
                  <BarOptionLoading key={item} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="mt-5 w-full lg:h-[calc(100dvh-450px)]">
            <div className="mt-5 w-full rounded-lg border border-border px-4 py-6">
              <ApiError
                retryFunction={() => {
                  void refetchBarList();
                }}
              />
            </div>
          </div>
        )}
      </div>
      <SortModal isOpen={isSortModalOpen} onClose={closeSortModal} changeSort={changeSort} />
    </>
  );
};

export default AmountStep;

const sortOptions: { title: string; value: SortType }[] = [
  {
    title: "ارزان‌ترین",
    value: "ASCENDING",
  },
  {
    title: "گران‌ترین",
    value: "DESCENDING",
  },
];

const SortModal = ({
  isOpen,
  onClose,
  changeSort,
}: {
  isOpen: boolean;
  onClose: () => void;
  changeSort: (type: SortType) => void;
}) => {
  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={onClose}
      dialogContentClassName="max-w-[370px]"
      showCloseButton={false}
      title={
        <div className="flex w-full items-center justify-center lg:justify-between">
          <div className="text-sm font-bold text-foreground">مرتب سازی بر اساس</div>
          <button
            type="button"
            onClick={onClose}
            className="hidden h-6! w-6! items-center justify-center border-none! text-foreground transition-colors outline-none! lg:flex"
            aria-label="بستن"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      }
    >
      <div className="w-full">
        {sortOptions.map((item) => (
          <div
            key={item.value}
            className="w-full cursor-pointer border-b border-muted py-6 text-sm font-medium text-foreground last:border-none"
            {...pressable(() => {
              changeSort(item.value);
            })}
          >
            {item.title}
          </div>
        ))}
      </div>
    </DrawerOrModal>
  );
};
