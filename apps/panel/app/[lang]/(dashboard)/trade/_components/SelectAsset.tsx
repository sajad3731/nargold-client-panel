"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";

import { useOtcSearchBaseCurrencies, type OTCBaseCurrencyOutputDTOV1 } from "@nargold/data";
import { Button, ChevronDown, Skeleton, X } from "@nargold/uikit";

import { ApiError } from "@/components/api-error";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { useProfileUser } from "@/components/profile";

import {
  buildTradeHref,
  isLimitTradeMetal,
  parseTradeOrderType,
  replaceTradeHref,
  TRADE_ORDER_TYPE_PARAM,
} from "./order-type";
import { currencyLabel } from "./trade-math";

const SelectAsset = () => {
  const [isOptionsModalOpen, setIsOptionsModalOpen] = useState(false);
  const searchParams = useSearchParams();
  const metalType = searchParams.get("metal_type") ?? "GOLD18";

  const closeOptionsModal = () => {
    setIsOptionsModalOpen(false);
  };

  return (
    <>
      <Button
        variant="ghost"
        className="h-fit w-fit p-0 text-xl font-bold text-foreground hover:bg-transparent"
        onClick={() => {
          setIsOptionsModalOpen(true);
        }}
      >
        خرید و فروش {currencyLabel(metalType, "طلا")} <ChevronDown className="h-4 w-4" />
      </Button>

      <AssetsOptionsModal isOpen={isOptionsModalOpen} onClose={closeOptionsModal} />
    </>
  );
};

export default SelectAsset;

export const AssetsOptionsModal = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode") ?? "buy";
  const orderType = parseTradeOrderType(searchParams.get(TRADE_ORDER_TYPE_PARAM));

  const { userUuid } = useProfileUser();
  const {
    data: baseCurrencies,
    isLoading,
    isError,
    refetch,
  } = useOtcSearchBaseCurrencies(userUuid);

  // The limit form trades only the primary metals (GOLD18, SILVER999).
  const allAssets = baseCurrencies?.data?.bases ?? [];
  const assets =
    orderType === "limit"
      ? allAssets.filter((item) => isLimitTradeMetal(item.currency.code))
      : allAssets;

  const selectAsset = (asset: OTCBaseCurrencyOutputDTOV1) => {
    // Close first, then switch in place: the picker belongs to the same form
    // instance, so it closes exactly once and is never remounted open.
    onClose();
    replaceTradeHref(buildTradeHref({ mode, metalType: asset.currency.code, type: orderType }));
  };

  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={onClose}
      title={
        <div className="flex w-full justify-between">
          <div className="text-xl font-bold text-primary">معامله</div>
          <button
            type="button"
            onClick={onClose}
            className="h-6! w-6! border-none! text-foreground transition-colors"
            aria-label="بستن"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      }
      dialogContentClassName="max-w-[370px]"
      showCloseButton={false}
    >
      <div className="custom-scroll flex max-h-[70vh] w-full flex-col overflow-y-auto lg:max-h-[500px]">
        {isLoading &&
          [1, 2].map((item) => (
            <div
              key={item}
              className="flex w-full items-center gap-x-2 border-b border-border py-6 last:border-none"
            >
              <Skeleton className="h-6 w-6 rounded-full" />
              <Skeleton className="h-5 w-32 rounded-full" />
            </div>
          ))}
        {!isLoading && isError && <ApiError retryFunction={() => refetch()} />}
        {!isLoading && !isError && assets.length === 0 && (
          <div className="w-full py-10 text-center text-sm font-medium text-muted-foreground">
            دارایی‌ای برای معامله یافت نشد
          </div>
        )}
        {!isLoading &&
          !isError &&
          assets.length > 0 &&
          assets.map((item) => (
            <button
              key={item.currency.code}
              type="button"
              onClick={() => selectAsset(item)}
              className="flex w-full cursor-pointer items-center gap-x-2 border-b border-border py-6 text-right last:border-none"
            >
              {item.currency.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element -- currency logo URL comes from the API (any host, often SVG)
                <img
                  width={24}
                  height={24}
                  alt={item.currency.persian_name}
                  src={item.currency.logo_url}
                  className="h-6 w-6 rounded-full object-contain"
                />
              ) : (
                <Skeleton className="h-6 w-6 rounded-full" />
              )}
              <div className="text-sm font-medium text-foreground">
                خرید و فروش {item.currency.persian_name}
              </div>
            </button>
          ))}
      </div>
    </DrawerOrModal>
  );
};
