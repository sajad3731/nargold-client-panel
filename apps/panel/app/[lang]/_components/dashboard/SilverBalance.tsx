import type { AccountWithMarketNormalized } from "@nargold/data/ledger/merge-accounts-with-markets";
import { decimalize } from "@nargold/utils";

import BalanceCard from "./BalanceCard";

interface Props {
  account?: AccountWithMarketNormalized;
  isLoading?: boolean;
}

const SilverBalance = ({ account, isLoading = false }: Props) => {
  const balanceDp = decimalize(account?.currency.precision).dp();
  return (
    <BalanceCard
      assetType="SILVER"
      balance={decimalize(account?.available).toDP(balanceDp).toFixed()}
      balanceInTmn={account?.value_in_irt}
      changePercent={account?.change_24h_percent}
      isLoading={isLoading}
      isMarketActive={account?.otc_markets?.irr_market_active}
    />
  );
};

export default SilverBalance;
