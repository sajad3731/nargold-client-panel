import { create } from "zustand";

import type {
  DeliverySearchLineNormalized,
  DeliverySearchProductNormalized,
  PaymentAccountOutputDTOV1,
  PickupBranchOutputDTOV1,
  PickupBranchSlotOutputDTOV1,
} from "@nargold/data";

export type RedeemDeliveryType = "STORE" | "HOME";

export type DeliveryProductWithAmount = DeliverySearchProductNormalized & {
  amount: number;
};

export interface CartInfo {
  totalProduct: string;
  totalFee: string;
  totalValue: string;
}

interface RedeemStoreType {
  line: DeliverySearchLineNormalized | undefined;
  setLine: (line: DeliverySearchLineNormalized) => void;
  deliveryType: RedeemDeliveryType;
  setDeliveryType: (type: RedeemDeliveryType) => void;
  selectedBarList: DeliveryProductWithAmount[];
  setSelectedBarList: (list: DeliveryProductWithAmount[]) => void;
  userBalance: string;
  setUserBalance: (value: string) => void;
  pickupBranch: PickupBranchOutputDTOV1 | undefined;
  setPickupBranch: (value: PickupBranchOutputDTOV1) => void;
  pickupBranchSlot: PickupBranchSlotOutputDTOV1 | undefined;
  setPickupBranchSlot: (value: PickupBranchSlotOutputDTOV1) => void;
  payment: PaymentAccountOutputDTOV1 | undefined;
  setPayment: (value: PaymentAccountOutputDTOV1) => void;
  cartInfo: CartInfo;
  setCartInfo: (value: CartInfo) => void;
  isDeliveryQuoteOrderPending: boolean;
  setIsDeliveryQuoteOrderPending: (value: boolean) => void;
  reset: () => void;
}

export const useRedeemStore = create<RedeemStoreType>()((set) => ({
  line: undefined,
  setLine: (line) => set(() => ({ line })),
  deliveryType: "STORE",
  setDeliveryType: (type) => set(() => ({ deliveryType: type })),
  selectedBarList: [],
  setSelectedBarList: (list) => set(() => ({ selectedBarList: [...list] })),
  userBalance: "0",
  setUserBalance: (value) => set(() => ({ userBalance: value })),
  pickupBranch: undefined,
  setPickupBranch: (value) => set(() => ({ pickupBranch: value })),
  pickupBranchSlot: undefined,
  setPickupBranchSlot: (value) => set(() => ({ pickupBranchSlot: value })),
  payment: undefined,
  setPayment: (value) => set(() => ({ payment: value })),
  cartInfo: {
    totalFee: "0",
    totalProduct: "0",
    totalValue: "0",
  },
  setCartInfo: (value) => set(() => ({ cartInfo: value })),
  isDeliveryQuoteOrderPending: false,
  setIsDeliveryQuoteOrderPending: (value) => set(() => ({ isDeliveryQuoteOrderPending: value })),
  reset: () =>
    set(() => ({
      line: undefined,
      deliveryType: "STORE",
      selectedBarList: [],
      userBalance: "0",
      pickupBranch: undefined,
      pickupBranchSlot: undefined,
      payment: undefined,
      cartInfo: {
        totalFee: "0",
        totalProduct: "0",
        totalValue: "0",
      },
    })),
}));
