import { formatCompactToman, isUnlimitedLimit, type Irt } from "@nargold/utils";

export type OnboardingLimitBullet = {
  prefix: string;
  emphasis: string;
  suffix: string;
};

const FALLBACK_DEPOSIT: OnboardingLimitBullet = {
  prefix: "به صورت",
  emphasis: "نامحدود",
  suffix: "واریز کنید!",
};

const FALLBACK_FIAT_WITHDRAW: OnboardingLimitBullet = {
  prefix: "تا",
  emphasis: "300 میلیون تومان",
  suffix: "برداشت ریالی کنید!",
};

export function getOnboardingFiatDepositBullet(
  maxIrt: Irt | null | undefined,
): OnboardingLimitBullet {
  if (maxIrt == null) return FALLBACK_DEPOSIT;
  if (isUnlimitedLimit(maxIrt)) {
    return { prefix: "به صورت", emphasis: "نامحدود", suffix: "واریز کنید!" };
  }
  return { prefix: "تا", emphasis: formatCompactToman(maxIrt), suffix: "واریز کنید!" };
}

export function getOnboardingFiatWithdrawBullet(
  maxIrt: Irt | null | undefined,
): OnboardingLimitBullet {
  if (maxIrt == null) return FALLBACK_FIAT_WITHDRAW;
  if (isUnlimitedLimit(maxIrt)) {
    return {
      prefix: "به صورت",
      emphasis: "نامحدود",
      suffix: "برداشت ریالی کنید!",
    };
  }
  return {
    prefix: "تا",
    emphasis: formatCompactToman(maxIrt),
    suffix: "برداشت ریالی کنید!",
  };
}
