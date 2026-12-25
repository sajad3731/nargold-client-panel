# Money handling — Rial (IRR) ↔ Toman (TMN)

This document is the source of truth for how monetary values flow through the
codebase. **Read it before you touch any code that displays, computes, or
submits an amount.**

---

## TL;DR

- Backend speaks **Rial (IRR)** on the wire — always.
- The whole app thinks and displays in **Toman (TMN)** — always.
- The data layer converts on read (`÷10`) and on write (`×10`). **No UI/page/
  component/hook outside `libs/data` ever divides or multiplies by 10.**
- All monetary math goes through `@nargold/utils/money`, which wraps `decimal.js`
  behind a domain API with branded `Rial` / `Irt` types.
- For raw Rial → integer Toman (no fractional تومان), use `rialToIrtFloor`.

---

## Why

JavaScript `number` loses precision on large Rial values (`9007199254740993`
becomes `9007199254740992`) and on fractional Toman math
(`0.1 + 0.2 !== 0.3`). Deposits, withdrawals, trades, order quantities, and fee
math all need exact arithmetic — so we don't use `+ - * /` on raw monetary
numbers anywhere.

---

## The three layers

```
┌─────────────────────────────────────────────────────────────────┐
│  apps/panel (and any future apps)                               │
│  ─ consumes *Normalized / *Serialized hooks                     │
│  ─ uses formatIrt / parseIrt / arithmetic helpers               │
│  ─ never imports raw generated hooks for monetary endpoints     │
│  ─ never imports the money utility for currency math? wrong:    │
│    must use it — never raw + - * /                              │
└─────────────────────────────────────────────────────────────────┘
            │ depends on
            ▼
┌─────────────────────────────────────────────────────────────────┐
│  libs/data                                                      │
│  ─ generated/   ← Orval output; never edit                      │
│  ─ <domain>/normalize-*.ts   Rial → Toman (read path)           │
│  ─ <domain>/serialize-*.ts   Toman → Rial (write path)          │
│  ─ hooks/use-normalized.ts   wrapper hooks with `select`        │
│  ─ hooks/use-serialized.ts   wrapper hooks with `mutationFn`    │
│  ─ _common/remap-irr-currency.ts  shared currency-meta rename   │
└─────────────────────────────────────────────────────────────────┘
            │ depends on
            ▼
┌─────────────────────────────────────────────────────────────────┐
│  libs/utils/src/utils/money                                     │
│  ─ Branded `Rial` / `Irt` types (compile-time tags on string)   │
│  ─ rialToIrt, rialToIrtFloor, irtToRial   (the only ÷10 / ×10)  │
│  ─ addIrt, subIrt, mulIrt, divIrt, percentOfIrt, ratioToPercent │
│  ─ compareIrt, isZeroIrt, isNegativeIrt, absIrt, negIrt         │
│  ─ minIrt, maxIrt                                               │
│  ─ formatIrt, formatRial, parseIrt                              │
└─────────────────────────────────────────────────────────────────┘
```

**Dependency direction is one-way.** `utils/money` depends on nothing.
`libs/data` depends on `utils/money`. Apps depend on both. Cycles are a smell —
if you need one, the dependency is in the wrong layer.

---

## Naming: IRR vs IRT vs TMN

There are three names you'll see. Don't mix them up.

| Where                                                                         | Name            | Why                                                                      |
| ----------------------------------------------------------------------------- | --------------- | ------------------------------------------------------------------------ |
| Backend JSON, generated client, raw response                                  | `IRR` / `*_irr` | Rial — the wire unit                                                     |
| Branded TypeScript type                                                       | `Irt`           | Toman type marker (chose `Irt` for the brand symbol; keep it consistent) |
| Display currency code shown in the UI / on `CurrencyMetaDTO.code` after remap | `TMN`           | What users read                                                          |
| Persian display name                                                          | `تومان`         | Replaces `ریال` post-remap                                               |
| English display name                                                          | `Toman`         | Replaces `Rial` post-remap                                               |

So a normalized currency for the IRR account looks like:

```ts
{ code: 'TMN', english_name: 'Iranian Toman', persian_name: 'تومان', ... }
```

…and the field that holds its converted balance is typed `Irt`. The wire field
on the raw response is still `*_irr` / `IRR`. **Field renames (`_irr` → `_irt`)
apply only to the post-normalization shape**; never rename anything in
`libs/data/src/generated/**`.

---

## What's already wired up

### Read path (normalizers + `useXxxNormalized` hooks)

| Domain   | Endpoint                                | Normalizer file                              | Hook                                                          |
| -------- | --------------------------------------- | -------------------------------------------- | ------------------------------------------------------------- |
| Ledger   | `GET portfolio-stats`                   | `ledger/normalize-portfolio-stats.ts`        | `useLedgerGetPortfolioStatsNormalized`                        |
| Ledger   | `GET list-user-accounts`                | `ledger/normalize-user-accounts.ts`          | `useLedgerListUserAccountsNormalized`                         |
| Ledger   | `GET get-allocation`                    | `ledger/normalize-allocation.ts`             | `useLedgerGetAllocationNormalized`                            |
| Ledger   | `GET get-portfolio-history`             | `ledger/normalize-portfolio-history.ts`      | `useLedgerGetPortfolioHistoryNormalized`                      |
| Ledger   | `GET get-user-balance`                  | `ledger/normalize-balance.ts`                | `useLedgerGetUserBalanceNormalized`                           |
| Fiat     | `GET get-fiat-deposit-detail`           | `fiat/normalize-deposit.ts`                  | `useApiRouterTypeFIATGetFiatDepositDetailNormalized`          |
| Fiat     | `GET search-fiat-deposits`              | `fiat/normalize-deposit.ts`                  | `useApiRouterTypeFIATSearchFiatDepositsNormalized`            |
| Fiat     | `GET get-fiat-withdraw-detail`          | `fiat/normalize-withdraw.ts`                 | `useApiRouterTypeFIATGetFiatWithdrawDetailNormalized`         |
| Fiat     | `GET search-fiat-withdraws`             | `fiat/normalize-withdraw.ts`                 | `useApiRouterTypeFIATSearchFiatWithdrawsNormalized`           |
| Fiat     | `GET get-user-limitations`              | `fiat/normalize-limitations.ts`              | `useApiRouterTypeFIATGetUserLimitationsNormalized`            |
| KYC      | `GET get-kyc-limitation-configs-public` | `kyc/normalize-public-limitations.ts`        | `useApiRouterTypeFIATGetKycLimitationConfigsPublicNormalized` |
| OTC      | `GET get-trade`                         | `otc/normalize-trade.ts`                     | `useOtcGetTradeNormalized`                                    |
| OTC      | `GET list-trades`                       | `otc/normalize-trade.ts`                     | `useOtcListTradesNormalized`                                  |
| OTC      | `GET list-quotes-for-base`              | `otc/normalize-quotes-for-base.ts`           | `useOtcListQuotesForBaseNormalized`                           |
| OTC      | `GET get-quote`                         | `otc/normalize-quote.ts`                     | `useOtcGetQuoteNormalized`                                    |
| Prices   | `GET get-market-stats`                  | `prices/normalize-market-stats.ts`           | `usePricesGetMarketStatsNormalized`                           |
| Referral | `GET referral/codes/{uuid}`             | `referral/normalize-referral-code-detail.ts` | `useApiRouterTypeREPORTGetReferralCodeDetailNormalized`       |
| Referral | `GET referral/referees/{uuid}`          | `referral/normalize-referee-detail.ts`       | `useApiRouterTypeREPORTGetRefereeDetailNormalized`            |
| Referral | `GET referral/bonus`                    | `referral/normalize-referral-bonus.ts`       | `useApiRouterTypeREPORTSearchReferralBonusesNormalized`       |
| Referral | `GET referral/bonus/{uuid}`             | `referral/normalize-referral-bonus.ts`       | `useApiRouterTypeREPORTGetReferralBonusDetailNormalized`      |

### Write path (serializers + `useXxxSerialized` hooks)

| Domain | Endpoint                        | Serializer file                      | Hook                                                   |
| ------ | ------------------------------- | ------------------------------------ | ------------------------------------------------------ |
| Fiat   | `POST create-manual-deposit`    | `fiat/serialize-create-deposit.ts`   | `useApiRouterTypeFIATCreateManualDepositSerialized`    |
| Fiat   | `POST request-instant-withdraw` | `fiat/serialize-request-withdraw.ts` | `useApiRouterTypeFIATRequestInstantWithdrawSerialized` |

### Raw hooks are still exported

The original generated hooks remain available (`useLedgerGetPortfolioStats`,
`apiRouterTypeFIATCreateManualDeposit`, etc.). Use them only when you genuinely
need raw Rial — vanishingly rare in app code.

---

## Rules — non-negotiable

1. **No `/ 10`, `* 10`, `Math.floor(.../10)`, or any /×10 anywhere outside
   `libs/utils/src/utils/money`.** Grep before you ship.
2. **No `+ - * /` on raw monetary numbers anywhere.** Use `addIrt`, `subIrt`,
   `mulIrt`, `divIrt`, `percentOfIrt`. Even "small" UI math (sliders, fee
   percentages, balance percentages) goes through these.
3. **No `parseFloat(x.amount_irr)` / `Number(x.amount_irr)` in app code.** If
   you're tempted, you need the Normalized hook instead.
4. **Never edit anything in `libs/data/src/generated/**`.** That's regenerated
   from the OpenAPI spec. Wrap, don't edit.
5. **Branded types at module boundaries.** Anything monetary that crosses a
   module boundary (function arg, props, state, return type) is `Rial` or
   `Irt`, never bare `string` / `number`.
6. **The wire schema never changes.** `total_value_irr` stays `total_value_irr`
   on the raw response. Only the normalized output gets `_irt` field names.
7. **Don't add `// IRR to Toman` style comments.** The function name
   (`rialToIrt`) is the comment.
8. **The currency code shown to users is `TMN`, not `IRT`.** The brand symbol
   `Irt` is internal. See "Naming" above.

---

## Adding a new endpoint

### Read path — endpoint returns monetary fields

1. **Identify the fields.** Anything `*_irr`, `*_in_irr`, `price_*_irr`, or a
   `*_amount` on an IRR account is Rial. Fields denominated in a non-IRR
   quote currency (e.g. `applied_price` on a USDT/USDT trade) are not — leave
   those alone.
2. **Write the normalizer** at `libs/data/src/<domain>/normalize-<thing>.ts`.
   Pattern:

   ```ts
   import { rialToIrt, type Irt } from "@nargold/utils";

   import type { domainGetThingResponseSuccess } from "../generated/api";
   import type { ThingOutputDTOV1 } from "../generated/model/thingOutputDTOV1";

   export interface ThingNormalized extends Omit<ThingOutputDTOV1, "amount_irr"> {
     amount_irt: Irt;
   }

   export interface DomainGetThingResponseNormalized extends Omit<
     domainGetThingResponseSuccess,
     "data"
   > {
     data: ThingNormalized;
   }

   export function normalizeThing(t: ThingOutputDTOV1): ThingNormalized {
     const { amount_irr, ...rest } = t;
     return { ...rest, amount_irt: rialToIrt(amount_irr) };
   }

   export function normalizeDomainGetThingResponse(
     response: domainGetThingResponseSuccess,
   ): DomainGetThingResponseNormalized {
     return { ...response, data: normalizeThing(response.data) };
   }
   ```

3. **If the endpoint returns a `CurrencyMetaDTO` for an IRR account, also
   remap it** with `remapIrrCurrencyToIrt` from `_common/remap-irr-currency.ts`
   so the UI sees `code: 'TMN'`, `persian_name: 'تومان'`,
   `english_name: 'Iranian Toman'`. The helper is a no-op for non-IRR.

4. **Add a wrapper hook** in `libs/data/src/hooks/use-normalized.ts`. Copy any
   existing hook in that file and change the imports/types — they all follow
   the same `select`-via-React-Query pattern. Keep the parameter signature
   identical to the generated hook so it's a drop-in replacement.

5. **Export the normalizer, types, and hook** from `libs/data/src/index.ts`.

6. **Migrate consumers**: swap `useGeneratedHook` → `useGeneratedHookNormalized`
   in the app code, and read the new `_irt` field instead of the old `_irr`
   one. Use `formatIrt` for display.

### Special cases

- **Field is in the quote currency, not always Rial** (OTC quotes, market
  prices): only normalize when `quote_currency.code === 'IRR'`. See
  `otc/normalize-quote.ts` for the pattern (early-return for non-IRR).
- **Field must render as integer Toman** (order min/max, prices the UI shows
  without decimals): use `rialToIrtFloor` instead of `rialToIrt`. It divides
  by 10 then truncates toward zero (`'9999.99' → '9999'`, `'1' → '0'`).
- **For accounts** with `currency.code === 'IRR'`, the `available` and
  `blocked` balances are also Rial; convert them too and remap the currency.
  See `ledger/normalize-account.ts` and `ledger/normalize-balance.ts`.

### Write path — endpoint accepts monetary fields

1. **Write the serializer** at `libs/data/src/<domain>/serialize-<thing>.ts`:

   ```ts
   import { irtToRial, type Irt } from "@nargold/utils";

   import type { CreateThingInputDTOV1 } from "../generated/model/createThingInputDTOV1";

   export type CreateThingInputIrt = Omit<CreateThingInputDTOV1, "amount"> & {
     amount: Irt | string | number;
   };

   export function serializeCreateThingBody(body: CreateThingInputIrt): CreateThingInputDTOV1 {
     return { ...body, amount: irtToRial(body.amount) };
   }
   ```

2. **Wrap the mutation hook** in `libs/data/src/hooks/use-serialized.ts`,
   following the pattern in there (apply the serializer inside `mutationFn`).
3. **Export both** from `libs/data/src/index.ts`.
4. **Migrate consumers**: pass Toman amounts (`Irt`) directly — the serializer
   does the `×10` for you.

---

## Using the money utility in app code

Import once:

```ts
import {
  addIrt,
  compareIrt,
  divIrt,
  formatIrt,
  irtToRial,
  isNegativeIrt,
  isZeroIrt,
  maxIrt,
  minIrt,
  mulIrt,
  parseIrt,
  percentOfIrt,
  ratioToPercent,
  rialToIrt,
  subIrt,
  type Irt,
} from "@nargold/utils";
```

Common patterns:

```ts
// Display
formatIrt(stats.total_value_irt)              // → "۱٬۲۳۴٬۵۶۷"
formatIrt(amount, { locale: 'en-US' })        // → "1,234,567"
formatIrt(change, { showSign: true })         // → "+۱۲۳"

// Parse a form input (Persian/English digits, separators OK)
const amount: Irt = parseIrt(inputValue)      // "۱,۲۳۴" → '1234'

// Arithmetic
const fee = percentOfIrt(amount, '0.05')      // 0.05% of amount
const final = subIrt(amount, fee)
const total = addIrt(a, b)

// Comparisons & guards
if (compareIrt(amount, balance) > 0) { ... }
if (isZeroIrt(amount)) { ... }

// UI slider — % of balance
const pct = ratioToPercent(amount, balance)   // → number
const target = percentOfIrt(balance, pct)     // Irt back

// Boundaries
const constrained = minIrt(maxIrt(amount, MIN), MAX)
```

---

## Verification

- Workspace type-check: `pnpm type-check`
- Money utility unit tests: `pnpm --filter @nargold/utils test:run`
- Grep for leaks (should return zero hits outside `libs/utils/src/utils/money`
  and `libs/data/src/generated`):

  ```bash
  grep -rnE '/ ?10\b|\* ?10\b' apps libs --include='*.ts' --include='*.tsx' \
    | grep -v 'generated/' | grep -v 'utils/money/'
  ```

  Tailwind opacity (`bg-destructive/10`) is a false positive — ignore.

- Spot-check each touched screen: displayed value matches what we got before
  the refactor (no off-by-10, no precision drift). For mutations, confirm the
  request body sent to the backend is `×10` of what the form holds.

---

## Files to know

| File                                          | Role                                       |
| --------------------------------------------- | ------------------------------------------ |
| `libs/utils/src/utils/money/types.ts`         | Branded `Rial`/`Irt` types                 |
| `libs/utils/src/utils/money/decimal.ts`       | `toDecimal`, safe parsing                  |
| `libs/utils/src/utils/money/convert.ts`       | `rialToIrt`, `rialToIrtFloor`, `irtToRial` |
| `libs/utils/src/utils/money/arithmetic.ts`    | All decimal-safe ops                       |
| `libs/utils/src/utils/money/format.ts`        | `formatIrt`, `formatRial`, `parseIrt`      |
| `libs/utils/src/utils/money/index.ts`         | Public surface                             |
| `libs/utils/src/tests/money/*.test.ts`        | Unit tests — copy patterns when extending  |
| `libs/data/src/_common/remap-irr-currency.ts` | `CurrencyMetaDTO` IRR→TMN rename           |
| `libs/data/src/<domain>/normalize-*.ts`       | One file per read endpoint                 |
| `libs/data/src/<domain>/serialize-*.ts`       | One file per write endpoint                |
| `libs/data/src/hooks/use-normalized.ts`       | All `*Normalized` wrapper hooks            |
| `libs/data/src/hooks/use-serialized.ts`       | All `*Serialized` wrapper hooks            |
| `libs/data/src/index.ts`                      | Public surface — register new exports here |
