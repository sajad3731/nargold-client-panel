/**
 * Gift-code (MARKETING router) contract.
 *
 * PROVISIONAL — hand-written, not Orval-generated: the Nargold backend does not
 * expose `/marketing/gift-codes/*` yet, so these shapes mirror the published
 * contract the same service implements elsewhere. When the endpoints land in
 * `api.yaml`, delete this module and switch the panel to the generated
 * `useApiRouterTypeMARKETING*` hooks — the field names are identical, so the
 * swap is import-only.
 */

import type { CurrencyMeta } from "../generated/model/currencyMeta";
import type { CurrencyType } from "../generated/model/currencyType";

/** Gift code issuance mode. */
export const GiftCodeType = {
  UNIQUE: "UNIQUE",
  STATIC: "STATIC",
} as const;
export type GiftCodeType = (typeof GiftCodeType)[keyof typeof GiftCodeType];

/** STATIC gift-code variant (null for UNIQUE). */
export const GiftCodeVariantType = {
  NORMAL: "NORMAL",
  SOCIAL: "SOCIAL",
} as const;
export type GiftCodeVariantType = (typeof GiftCodeVariantType)[keyof typeof GiftCodeVariantType];

/** Payout row status. COMPLETED with the ledger transfer; REVERSED for clawback. */
export const CampaignPayoutStatusType = {
  COMPLETED: "COMPLETED",
  REVERSED: "REVERSED",
} as const;
export type CampaignPayoutStatusType =
  (typeof CampaignPayoutStatusType)[keyof typeof CampaignPayoutStatusType];

export interface ClaimGiftCodeRestInputDTOV1 {
  code: string;
}

export interface ClaimGiftCodeOutputDTOV1 {
  campaign_payout_uuid: string;
  gift_code_uuid: string;
  campaign_uuid: string;
  code: string;
  currency_type: CurrencyType;
  /** Denominated in `currency_type` — Rial when that is IRR. */
  amount: string;
  value_in_irr: string;
  internal_transfer_uuid: string;
  status_type: CampaignPayoutStatusType;
  eligibility_source_type: string;
  created_at: string;
  readonly currency_type_meta: CurrencyMeta;
}

export interface UserGiftCodePayoutOutputDTOV1 {
  campaign_payout_uuid: string;
  campaign_uuid: string;
  gift_code_uuid: string | null;
  code: string | null;
  gift_code_type: GiftCodeType | null;
  variant_type: GiftCodeVariantType | null;
  /** Denominated in `currency_type` — Rial when that is IRR. */
  amount: string;
  currency_type: CurrencyType;
  value_in_irr: string;
  status_type: CampaignPayoutStatusType;
  created_at: string;
  readonly currency_type_meta: CurrencyMeta;
}

export interface SearchUserGiftCodePayoutsOutputDTOV1 {
  items: UserGiftCodePayoutOutputDTOV1[];
  total_count: number;
}

export interface MarketingSearchGiftCodePayoutsParams {
  status_types?: CampaignPayoutStatusType[];
  currency_types?: CurrencyType[];
  gift_code_variant_types?: GiftCodeVariantType[];
  created_at_from?: string;
  created_at_to?: string;
  sort_field?: "created_at" | "amount" | "value_in_irr";
  sort_order?: "ascending" | "descending";
  page?: number;
  page_size?: number;
  gift_code_types?: GiftCodeType[];
}
