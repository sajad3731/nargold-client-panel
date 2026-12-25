# API Error-Code Map — nargold-backend-serve

Per-endpoint inventory of every domain error **code** (and `display_type`, HTTP status) reachable
from each HTTP endpoint, derived by **static transitive tracing** of the call graph
(service handler → logic entry method → private helpers → cross-domain logic → uncaught
repo/adapter raises), not from the declared `responses=` decorators.

Scope: HTTP endpoints only. Schedulers/workers (`fiat_scheduler`, `ledger_scheduler`,
`price_scheduler`/producer, `user_scheduler`, `notification_worker`) and background tasks
(e.g. OTC `run_trade_execution`) are **out of the HTTP response path** and are noted only
where they explain why a code is _not_ reachable.

Conventions:

- **Origin** cites the raising `logic_method` and, for cross-domain, the foreign logic/reader.
- "**+ common**" = the shared authenticated-endpoint codes (see [§1](#1-common-to-all-authenticated-endpoints)); not repeated per row.
- Bare ArchiPy raises that carry **no custom code** are written `(none) — <BaseClass>`; they
  surface with the framework's default body (no `display_type`), HTTP per the base class.
- "conditional" = statically reachable only on a specific branch (cache state, strategy, env).

---

## 0. Error class → code resolution table

Every raised domain class maps to exactly one `*ErrorMessageType` member (in
`src/models/types/error_types.py`) via its definition in `src/models/exceptions/<domain>.py`.
`display_type` defaults to `TOAST` when not set on the member.

| Exception class                                                                                    | Code                                           | Display    | HTTP                         | Base                    |
| -------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ---------- | ---------------------------- | ----------------------- |
| **auth.py**                                                                                        |                                                |            |                              |                         |
| AuthInvalidCurrentPasswordError                                                                    | `INVALID_CURRENT_PASSWORD`                     | TOAST      | 400                          | InvalidArgumentError    |
| AuthInvalidCredentialsError                                                                        | `INVALID_CREDENTIALS`                          | ALERT      | 401                          | UnauthenticatedError    |
| AuthTokenExpiredError                                                                              | `TOKEN_EXPIRED`                                | TOAST      | 401                          | TokenExpiredError       |
| AuthTooManyAttemptsError                                                                           | `TOO_MANY_ATTEMPTS`                            | TOAST      | 429                          | PermissionDeniedError   |
| AuthAccountInactiveError                                                                           | `ACCOUNT_INACTIVE`                             | ALERT      | 403                          | PermissionDeniedError   |
| AuthAccountRestrictedError                                                                         | `ACCOUNT_RESTRICTED`                           | ALERT      | 403                          | PermissionDeniedError   |
| AuthTwoFactorTokenExpiredError                                                                     | `TWO_FACTOR_TOKEN_EXPIRED`                     | TOAST      | 401                          | UnauthenticatedError    |
| AuthInvalidTwoFactorCodeError                                                                      | `INVALID_TWO_FACTOR_CODE`                      | TOAST      | 401                          | UnauthenticatedError    |
| AuthTwoFactorConfigNotFoundError                                                                   | `TWO_FACTOR_CONFIG_NOT_FOUND`                  | TOAST      | 401                          | UnauthenticatedError    |
| InvalidTOTPCodeError                                                                               | `INVALID_TOTP_CODE`                            | TOAST      | 400                          | InvalidArgumentError    |
| AuthForgotPasswordRateLimitExceededError                                                           | `FORGOT_PASSWORD_RATE_LIMIT_EXCEEDED`          | TOAST      | 429                          | InvalidArgumentError    |
| AuthForgotPasswordUserNotFoundError                                                                | `FORGOT_PASSWORD_USER_BAD_TOTP_FOUND`          | TOAST      | 400                          | InvalidArgumentError    |
| AuthCannotExpireCurrentSessionError                                                                | `CANNOT_EXPIRE_CURRENT_SESSION`                | TOAST      | 400                          | InvalidArgumentError    |
| AuthPasswordTooShortError                                                                          | `PASSWORD_TOO_SHORT`                           | VALIDATION | 400                          | InvalidArgumentError    |
| InvalidCredentialsError / InvalidSchemeError / MissingCredentialsError / UserNotAuthenticatedError | _(none)_                                       | —          | 401                          | UnauthenticatedError    |
| AuthInvalidTokenError                                                                              | _(none)_                                       | —          | 401                          | InvalidTokenError       |
| AuthPermissionDeniedError                                                                          | _(none)_                                       | —          | 403                          | PermissionDeniedError   |
| AuthUserNotFoundError / AuthSessionNotFoundError                                                   | _(none)_                                       | —          | 404                          | NotFoundError           |
| **content.py**                                                                                     |                                                |            |                              |                         |
| InvalidCurrencyTypeError                                                                           | `CONTENT_INVALID_CURRENCY_TYPE`                | VALIDATION | 400                          | InvalidArgumentError    |
| ContentNotFoundError                                                                               | `CONTENT_NOT_FOUND`                            | ALERT      | 404                          | NotFoundError           |
| **fiat.py**                                                                                        |                                                |            |                              |                         |
| FiatDepositNotFoundError                                                                           | `FIAT_DEPOSIT_NOT_FOUND`                       | TOAST      | 404                          | NotFoundError           |
| FiatWithdrawNotFoundError                                                                          | `FIAT_WITHDRAW_NOT_FOUND`                      | TOAST      | 404                          | NotFoundError           |
| FiatConfigNotFoundError                                                                            | `FIAT_CONFIG_NOT_FOUND`                        | TOAST      | 404                          | NotFoundError           |
| PlatformBankAccountNotFoundError                                                                   | `PLATFORM_BANK_ACCOUNT_NOT_FOUND`              | TOAST      | 404                          | NotFoundError           |
| KycLimitationConfigNotFoundError                                                                   | `KYC_LIMITATION_CONFIG_NOT_FOUND`              | TOAST      | 404                          | NotFoundError           |
| FiatBankAccountNotFoundError                                                                       | `BANK_ACCOUNT_NOT_FOUND`                       | TOAST      | 404                          | NotFoundError           |
| FiatWithdrawDisabledForKycError                                                                    | `FIAT_WITHDRAW_DISABLED_FOR_KYC`               | ACTION     | 403                          | PermissionDeniedError   |
| FiatWithdrawDisabledError                                                                          | `FIAT_WITHDRAW_DISABLED`                       | TOAST      | 400                          | InvalidArgumentError    |
| FiatDepositDisabledError                                                                           | `FIAT_DEPOSIT_DISABLED`                        | TOAST      | 400                          | InvalidArgumentError    |
| FiatWithdrawBelowMinimumError                                                                      | `FIAT_WITHDRAW_BELOW_MINIMUM`                  | VALIDATION | 400                          | InvalidArgumentError    |
| FiatDepositBelowMinimumError                                                                       | `FIAT_DEPOSIT_BELOW_MINIMUM`                   | VALIDATION | 400                          | InvalidArgumentError    |
| FiatWithdrawDailyLimitExceededError                                                                | `FIAT_WITHDRAW_DAILY_LIMIT_EXCEEDED`           | ALERT      | 400                          | InvalidArgumentError    |
| FiatWithdrawAutomaticDailyLimitExceededError                                                       | `FIAT_WITHDRAW_AUTOMATIC_DAILY_LIMIT_EXCEEDED` | ALERT      | 400                          | InvalidArgumentError    |
| FiatInsufficientBalanceError                                                                       | `FIAT_INSUFFICIENT_BALANCE`                    | ALERT      | 400                          | InvalidArgumentError    |
| BankAccountInactiveError                                                                           | `BANK_ACCOUNT_INACTIVE`                        | ACTION     | 400                          | InvalidArgumentError    |
| BankAccountNotVerifiedError                                                                        | `BANK_ACCOUNT_NOT_VERIFIED`                    | ACTION     | 400                          | InvalidArgumentError    |
| PlatformBankAccountInvalidForDepositError                                                          | `PLATFORM_BANK_ACCOUNT_INVALID_FOR_DEPOSIT`    | TOAST      | 400                          | InvalidArgumentError    |
| BankAccountAlreadyExistsError                                                                      | `BANK_ACCOUNT_ALREADY_EXISTS`                  | ACTION     | 400                          | InvalidArgumentError    |
| ThisDepositRequestExistsError                                                                      | `THIS_DEPOSIT_REQUEST_EXISTS`                  | ALERT      | 409                          | InvalidArgumentError    |
| WithdrawVersionConflictError                                                                       | `WITHDRAW_VERSION_CONFLICT`                    | TOAST      | 409                          | ConflictError           |
| WithdrawRetryCapExceededError                                                                      | `WITHDRAW_RETRY_CAP_EXCEEDED`                  | TOAST      | 409                          | InvalidArgumentError    |
| **fiat_gateway.py**                                                                                |                                                |            |                              |                         |
| ExternalServiceError                                                                               | _(none)_                                       | —          | 503                          | ServiceUnavailableError |
| JibitFiatProviderError                                                                             | _(plain Exception — internal)_                 | —          | —                            | Exception               |
| **kyc.py**                                                                                         |                                                |            |                              |                         |
| NationalIdMismatchError                                                                            | `MISMATCH_NATIONAL_CODE`                       | ALERT      | 400                          | InvalidArgumentError    |
| NationalCodeAlreadyExistsError                                                                     | `NATIONAL_CODE_ALREADY_EXISTS`                 | ACTION     | 400                          | InvalidArgumentError    |
| NationalIdBirthDateMismatchError                                                                   | `MISMATCH_NATIONAL_CODE_AND_BIRTHDATE`         | ALERT      | 400                          | InvalidArgumentError    |
| CardOwnershipMismatchError                                                                         | `MISMATCH_BANK_CARD_OWNERSHIP`                 | ALERT      | 400                          | InvalidArgumentError    |
| InvalidKycTypeBasicError                                                                           | `INVALID_KYC_TYPE_BASIC`                       | ACTION     | 400                          | InvalidArgumentError    |
| JibitAdapterHasError                                                                               | `KYC_JIBIT_PROVIDER_ERROR`                     | TOAST      | 502                          | InvalidArgumentError    |
| JibitAdapterError                                                                                  | _(dynamic Jibit code)_                         | ALERT¹     | 400/401/403/404/422/429/502² | InvalidArgumentError    |
| JibitProviderError                                                                                 | _(plain Exception — internal)_                 | —          | —                            | Exception               |
| **ledger.py**                                                                                      |                                                |            |                              |                         |
| InsufficientBalanceError                                                                           | `LEDGER_INSUFFICIENT_BALANCE`                  | ALERT      | 400                          | InvalidArgumentError    |
| InsufficientBlockedBalanceError                                                                    | `LEDGER_INSUFFICIENT_BLOCKED_BALANCE`          | ALERT      | 400                          | InvalidArgumentError    |
| AccountNotFoundError                                                                               | `LEDGER_ACCOUNT_NOT_FOUND`                     | TOAST      | 404                          | NotFoundError           |
| JournalEntryNotFoundError                                                                          | `LEDGER_JOURNAL_ENTRY_NOT_FOUND`               | TOAST      | 404                          | NotFoundError           |
| InvalidJournalEntryStateError                                                                      | `LEDGER_INVALID_JOURNAL_ENTRY_STATE`           | TOAST      | 400                          | InvalidArgumentError    |
| LedgerException / OptimisticLockError                                                              | _(internal — never surfaces)_                  | —          | —                            | Exception               |
| **notification.py**                                                                                |                                                |            |                              |                         |
| NotificationUserNotFoundError                                                                      | `NOTIFICATION_USER_NOT_FOUND`                  | TOAST      | 404                          | NotFoundError           |
| **otc.py**                                                                                         |                                                |            |                              |                         |
| OTCMarketNotFoundError                                                                             | `OTC_MARKET_NOT_FOUND`                         | TOAST      | 404                          | InvalidArgumentError    |
| OTCMarketInactiveError                                                                             | `OTC_MARKET_INACTIVE`                          | TOAST      | 400                          | InvalidArgumentError    |
| OTCQuoteExpiredError                                                                               | `OTC_QUOTE_EXPIRED`                            | ALERT      | 400                          | InvalidArgumentError    |
| OTCQuoteInvalidError                                                                               | `OTC_QUOTE_INVALID`                            | ALERT      | 400                          | InvalidArgumentError    |
| OTCInvalidAmountError                                                                              | `OTC_INVALID_AMOUNT`                           | VALIDATION | 400                          | InvalidArgumentError    |
| OTCTradeNotFoundError                                                                              | `OTC_TRADE_NOT_FOUND`                          | TOAST      | 404                          | NotFoundError           |
| OTCInsufficientProviderBalanceError                                                                | `OTC_INSUFFICIENT_PROVIDER_BALANCE`            | TOAST      | 503                          | InvalidArgumentError    |
| OTCLegProvisionNotConfiguredError                                                                  | `OTC_LEG_PROVISION_NOT_CONFIGURED`             | TOAST      | 503                          | InvalidArgumentError    |
| **price.py**                                                                                       |                                                |            |                              |                         |
| MarketUnavailableError                                                                             | `MARKET_UNAVAILABLE`                           | TOAST      | 503                          | InvalidArgumentError    |
| UnsupportedProviderError                                                                           | `UNSUPPORTED_PROVIDER`                         | TOAST      | 400                          | InvalidArgumentError    |
| PriceUnavailableError                                                                              | `PRICE_UNAVAILABLE`                            | TOAST      | 503                          | InvalidArgumentError    |
| ProviderUnavailableError / ProviderReconciliationUnknownError / PriceCacheError / PriceException   | _(internal — never surfaces)_                  | —          | —                            | Exception               |
| **user.py**                                                                                        |                                                |            |                              |                         |
| UserInvalidSignatureError                                                                          | `USER_INVALID_SIGNATURE`                       | VALIDATION | 400                          | InvalidArgumentError    |
| UserPhoneNumberAlreadyExistsError                                                                  | `USER_PHONE_NUMBER_ALREADY_EXISTS`             | ACTION     | 400                          | InvalidArgumentError    |
| UserInvalidEmailError                                                                              | `USER_INVALID_EMAIL`                           | VALIDATION | 400                          | InvalidArgumentError    |
| UserEventNotFoundError                                                                             | `USER_EVENT_NOT_FOUND`                         | TOAST      | 404                          | NotFoundError           |

¹ `JibitAdapterError` is created with `display_type=ALERT` at the call site (`kyc_logic.py:123`),
overriding the `create_jibit_error_detail` default of `VALIDATION`.
² HTTP is taken from the provider's `status_code` via `create_jibit_error_detail`
(`error_types.py:354-386`): 400→400, 401→401, 403→403, 404→404, 422→422, 429→429,
5xx→502, else 400/502.

---

## 1. Common to all authenticated endpoints

Every router carrying the `Depends(Authenticator)` dependency **and** the dispatcher's
`common_private_response` (`/api/v1/users/`** routers: auth-private, user, profile, referral,
notification, kyc, fiat-private, otc-private, ledger) can return the following **before or
independently of** the per-endpoint table. Declared base set
(`dispatcher.py:39`): `[UnauthenticatedError, UnknownError, UnavailableError, InvalidArgumentError, NotFoundError]`.

| Code                                 | Display | HTTP            | Origin                                                                                                     |
| ------------------------------------ | ------- | --------------- | ---------------------------------------------------------------------------------------------------------- |
| _(none)_ — MissingCredentialsError   | —       | 401             | `Authenticator.__call__:47` (no bearer)                                                                    |
| _(none)_ — InvalidSchemeError        | —       | 401             | `Authenticator.__call__:50` (scheme ≠ bearer)                                                              |
| _(none)_ — AuthInvalidTokenError     | —       | 401             | `_get_authenticated_user:72,76,84` (bad payload / no user_uuid / no session_uuid)                          |
| `TOKEN_EXPIRED`                      | TOAST   | 401             | `_get_authenticated_user:80`; `auth_logic.validate_session:400,402,404`                                    |
| _(none)_ — AuthPermissionDeniedError | —       | 403             | `Authenticator.__call__:54` (path `user_uuid` ≠ token `user_uuid`)                                         |
| _(none)_ — UserNotAuthenticatedError | —       | 401             | `user_logic.get_auth_user:133` (repo NotFound translated) via `_get_cached_user`                           |
| _(none)_ — generic base errors       | —       | 400/404/500/503 | declared `InvalidArgumentError`/`NotFoundError`/`UnknownError`/`UnavailableError`; uncaught repo/DB errors |

> The trace of the two methods the middleware funnels through (`validate_session`,
> `get_auth_user`) yields only `TOKEN_EXPIRED` and the no-code `UserNotAuthenticatedError`
> respectively — no other domain codes hide in the auth path.

**Public routers** (no auth dependency): content (`InvalidArgumentError, NotFoundError`),
price & ui-element (`InvalidArgumentError` only), `otc.public_routerV1`, `fiat.public_routerV1`,
`referral.publicRouterV1` (**no** `responses=` at all). `admin.routerV1` is mounted at
`/api/v1/configs` with `common_private_response` **but no auth dependency** — publicly reachable
despite advertising 401.

---

## 2. Auth domain — `auth_service`

Routers: `routerV1`/`old_routerV1` → `/api/v1/auth` (public); `private_routerV1` → `/api/v1/users` (auth).

### `POST /api/v1/auth/create-totp` — create_totp _(old_routerV1, hidden)_

| Code                               | Display | HTTP | Origin                                                              |
| ---------------------------------- | ------- | ---- | ------------------------------------------------------------------- |
| _(none)_ — DatabaseConstraintError | base    | 409  | `create_user` via `search_auth_users` (conditional, dup constraint) |

`search_auth_users` swallows NotFound (falls through to `create_user`).

### `POST /api/v1/auth/verify-totp` — verify_totp _(old_routerV1, hidden)_

| Code                                         | Display | HTTP | Origin                               |
| -------------------------------------------- | ------- | ---- | ------------------------------------ |
| _(none)_ — AuthUserNotFoundError             | —       | 404  | `verify_totp:194`                    |
| _(none)_ — NotFoundError("UserEntity")       | —       | 404  | `_check_user_exist:234` (translated) |
| _(none)_ — InvalidArgumentError("user_uuid") | —       | 400  | `_check_user_exist:237` (translated) |

### `POST /api/v1/auth/refresh-token` — refresh_token _(old_routerV1, hidden)_

| Code                                             | Display | HTTP | Origin                                                        |
| ------------------------------------------------ | ------- | ---- | ------------------------------------------------------------- |
| _(none)_ — InvalidTokenError / TokenExpiredError | base    | 401  | `Utils.decode_token` (conditional, bad/expired refresh token) |

### `POST /api/v1/auth/send-totp` — send_register_totp _(routerV1)_

No domain code. `get_user_by_phone` NotFound is swallowed (`user_uuid=None`). Declared `InvalidArgumentError` only reachable via downstream notification/repo validation (conditional).

### `POST /api/v1/auth/login` — user_login _(routerV1)_

| Code                  | Display | HTTP | Origin                                                                                                                                            |
| --------------------- | ------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `TOO_MANY_ATTEMPTS`   | TOAST   | 429  | `user_login:261,285`                                                                                                                              |
| `INVALID_CREDENTIALS` | ALERT   | 401  | `user_login:276` (user not found, translated), `:306` (bad password)                                                                              |
| `ACCOUNT_INACTIVE`    | ALERT   | 403  | `user_login:310`                                                                                                                                  |
| `ACCOUNT_RESTRICTED`  | ALERT   | 403  | `user_login:317` — **statically unreachable**: `check_user_restrictions` returns hardcoded `(False, None, None)` (`user_logic.py:221`, TODO stub) |

### `POST /api/v1/auth/register` — register_user _(routerV1)_

| Code                                            | Display | HTTP    | Origin                                                                      |
| ----------------------------------------------- | ------- | ------- | --------------------------------------------------------------------------- |
| _(none)_ — InvalidArgumentError / NotFoundError | base    | 400/404 | `_verify_totp_code`→repo (conditional, bad TOTP; skipped when env is local) |
| _(none)_ — DatabaseConstraintError              | base    | 409     | `_user_logic.create_user:84-86` (conditional, dup phone)                    |

### `POST /api/v1/auth/login/verify-2fa` — verify_2fa _(routerV1)_

| Code                          | Display | HTTP | Origin                                                 |
| ----------------------------- | ------- | ---- | ------------------------------------------------------ |
| `TWO_FACTOR_TOKEN_EXPIRED`    | TOAST   | 401  | `verify_2fa:482,485` (token-decode failure translated) |
| `TWO_FACTOR_CONFIG_NOT_FOUND` | TOAST   | 401  | `verify_2fa:496`                                       |
| `INVALID_TWO_FACTOR_CODE`     | TOAST   | 401  | `verify_2fa:503`                                       |

### `GET /api/v1/auth/login/security-alert` — get_security_alert _(routerV1)_

No reachable error codes (static config read).

### `POST /api/v1/auth/forgot-password/request` — request_forgot_password _(routerV1)_

| Code                                  | Display | HTTP | Origin                        |
| ------------------------------------- | ------- | ---- | ----------------------------- |
| `FORGOT_PASSWORD_RATE_LIMIT_EXCEEDED` | TOAST   | 429  | `request_forgot_password:861` |

`get_user_by_phone` NotFound swallowed.

### `POST /api/v1/auth/forgot-password/verify-otp` — verify_forgot_password_otp _(routerV1)_

| Code                                  | Display | HTTP | Origin                                                       |
| ------------------------------------- | ------- | ---- | ------------------------------------------------------------ |
| `INVALID_TOTP_CODE`                   | TOAST   | 400  | `verify_forgot_password_otp:928` (skipped when env is local) |
| `FORGOT_PASSWORD_USER_BAD_TOTP_FOUND` | TOAST   | 400  | `verify_forgot_password_otp:935` (NotFound translated)       |

### `PATCH /api/v1/auth/forgot-password/set-new-password` — set_forgot_password _(routerV1)_

| Code                                         | Display | HTTP | Origin                                                                |
| -------------------------------------------- | ------- | ---- | --------------------------------------------------------------------- |
| _(none)_ — InvalidArgumentError("signature") | —       | 400  | `_decode_password_flow_signature:1034`; `set_forgot_password:959,963` |

### Private (`/api/v1/users` + auth) — **+ common**

| `METHOD /path` — logic                                        | Codes (beyond common)                                                                                                                           |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST .../send-totp` — send_totp_by_user_and_type             | _(none custom)_; NotFound from `get_user_phone_number` folds into common                                                                        |
| `POST .../request-activate-2fa` — request_activate_2fa        | `INVALID_TWO_FACTOR_CODE` (TOAST/401, `:658`)                                                                                                   |
| `POST .../confirm-activate-2fa` — confirm_activate_2fa        | `TWO_FACTOR_CONFIG_NOT_FOUND` (`:695,697`); `INVALID_TWO_FACTOR_CODE` (`:700`)                                                                  |
| `DELETE .../disable-2fa` — disable_2fa                        | `INVALID_CURRENT_PASSWORD` (`:729`); `TWO_FACTOR_CONFIG_NOT_FOUND` (`:738`); `INVALID_TWO_FACTOR_CODE` (`:742`)                                 |
| `POST .../change-password/request` — request_change_password  | `INVALID_CURRENT_PASSWORD` (`:1065`)                                                                                                            |
| `PATCH .../change-password/confirm` — confirm_change_password | _(none)_ — InvalidArgumentError("signature") (`:1034,1111,1115`); `INVALID_TOTP_CODE` (`:1129`, repo-InvalidArgument translated, skipped local) |
| `GET .../sessions` — search_sessions_by_user                  | _(none custom)_                                                                                                                                 |
| `GET .../devices` — search_devices_by_user                    | _(none custom)_                                                                                                                                 |
| `GET .../sessions/{session_uuid}` — get_user_session          | _(none)_ — AuthSessionNotFoundError (404, `:452`)                                                                                               |
| `DELETE .../logout` — logout                                  | _(none)_ — AuthInvalidTokenError (401, `:459,464,468`)                                                                                          |
| `DELETE .../sessions/{session_uuid}` — expire_session         | `CANNOT_EXPIRE_CURRENT_SESSION` (`:1176`)                                                                                                       |
| `DELETE .../sessions` — expire_all_other_sessions             | _(none)_ — AuthInvalidTokenError (401, handler `auth_service.py:618,623,627`)                                                                   |

---

## 3. User / Profile / Referral domain

Routers all mounted at `/api/v1/users` (auth) **except** `referral.publicRouterV1` → `/api/v1` (no auth, no common).

### User — `user_service` (auth)

| `METHOD /path` — logic                                                       | Codes (beyond common)                                                                                         |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `GET /api/v1/users/{user_uuid}` — get_user (+ `auth_logic.get_2fa_status`)   | _(none)_ — NotFoundError from `user_postgres_adapter.get_user` (user missing); `get_2fa_status` has no raises |
| `GET /api/v1/users/{user_uuid}/features` — get_user_features                 | _(none custom)_ — declared `NotFoundError` not produced (returns empty DTO)                                   |
| `GET /api/v1/users/{user_uuid}/restrictions/status` — get_restriction_status | _(none custom)_                                                                                               |

### Profile — `profile_service` (auth)

| `METHOD /path` — logic                                                    | Codes (beyond common)                                                                                                                  |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `GET .../events` — search_events_by_user                                  | _(none custom)_                                                                                                                        |
| `GET .../events/{event_uuid}` — get_user_event                            | **bug**: adapter returns `None`→`model_validate(None)`→ pydantic 500, **not** the declared `NotFoundError` (`profile_logic.py:371`)    |
| `POST .../change-phone/verify-current` — verify_change_phone_current_totp | _(none)_ — InvalidArgumentError (OTP mismatch, `profile_redis_adapter.py:36,40`; skipped local)                                        |
| `POST .../change-phone/submit-new-phone` — submit_new_phone_for_change    | `USER_INVALID_SIGNATURE` (`:128,156`); `USER_PHONE_NUMBER_ALREADY_EXISTS` (`:161,168`); _(none)_ NotFound from `get_user_phone_number` |
| `POST .../change-phone/confirm` — confirm_change_phone                    | `USER_INVALID_SIGNATURE` (`:128,211`); _(none)_ InvalidArgumentError (new-phone OTP, skipped local)                                    |
| `PATCH .../change-email` — change_email                                   | _(none)_ NotFoundError from `update_user` (conditional). `USER_INVALID_EMAIL` **not** raised here (no validation)                      |
| `POST .../verify-email/request` — request_verify_email                    | `USER_INVALID_EMAIL` (`:284` no email, `:287` status not PENDING); _(none)_ NotFound from `get_user`                                   |
| `POST .../verify-email/confirm` — verify_email                            | _(none)_ InvalidArgumentError (OTP, skipped local); _(none)_ NotFound from `update_user`                                               |

### Referral — `referral_service`

| `METHOD /path` — logic                                                                           | Codes                                                                                                                            |
| ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/v1/users/{user_uuid}/referral-config` — get_referral_config_by_referer                 | _(none)_ — NotFoundError("ReferralConfig") raised by **handler** `referral_service.py:92` when logic returns None **(+ common)** |
| `GET /api/v1/users/{user_uuid}/referrals` — search_referrals                                     | _(none custom)_ **(+ common)**                                                                                                   |
| `GET /api/v1/users/{user_uuid}/referral-configs` — search_referral_configs                       | _(none custom)_ **(+ common)**                                                                                                   |
| `GET /api/v1/referrals/validate` — validate_referral_code _(publicRouterV1, no auth, no common)_ | _(none)_ — returns `is_valid=False` instead of raising; only uncaught DB error → raw 500                                         |

---

## 4. Fiat domain — `fiat_service`

Routers: `public_routerV1` → `/api/v1` (no auth/common); `private_routerV1` → `/api/v1/users` (auth + common).
Per-endpoint methods are `@async_postgres_sqlalchemy_atomic_decorator`-wrapped.

### Public

| `METHOD /path` — logic                                                                           | Codes    |
| ------------------------------------------------------------------------------------------------ | -------- |
| `GET /api/v1/configs/kyc-limitation-configs` — get_active_kyc_limitation_configs_public_by_level | _(none)_ |
| `GET /api/v1/configs/bank-accounts` — get_bank_accounts                                          | _(none)_ |

### Private — **+ common**

### `GET .../limitations` — get_user_limitations

| Code                                   | Display | HTTP | Origin                             |
| -------------------------------------- | ------- | ---- | ---------------------------------- |
| _(none)_ — NotFoundError("UserEntity") | —       | 404  | `fiat_logic.py:1193` (ctx deleted) |
| `KYC_LIMITATION_CONFIG_NOT_FOUND`      | TOAST   | 404  | `_get_kyc_limitation_config:260`   |

### `POST .../fiat/card` — add_card / `POST .../fiat/sheba` — add_sheba

| Code                                   | Display | HTTP     | Origin                                                                                               |
| -------------------------------------- | ------- | -------- | ---------------------------------------------------------------------------------------------------- |
| `INVALID_KYC_TYPE_BASIC`               | ACTION  | 400      | `_validate_user_criteria:791`                                                                        |
| `MISMATCH_BANK_CARD_OWNERSHIP`         | ALERT   | 400      | `kyc_logic.verify_card_ownership:406,418` / `verify_sheba_ownership:428,443`; `_map_jibit_error:116` |
| `MISMATCH_NATIONAL_CODE`               | ALERT   | 400      | `_map_jibit_error:97`                                                                                |
| `MISMATCH_NATIONAL_CODE_AND_BIRTHDATE` | ALERT   | 400      | `_map_jibit_error:103`                                                                               |
| `KYC_JIBIT_PROVIDER_ERROR`             | TOAST   | 502      | `_map_jibit_error:118`                                                                               |
| _(dynamic Jibit code)_                 | ALERT   | variable | `_map_jibit_error:125` (`JibitAdapterError`)                                                         |
| `BANK_ACCOUNT_ALREADY_EXISTS`          | ACTION  | 400      | `create_bank_account`→`fiat_postgres_adapter.py:141` (DatabaseConstraintError translated)            |

### `DELETE .../fiat/bank-accounts/{bank_account_uuid}` — delete_bank_account

| Code                     | Display | HTTP | Origin                                                                |
| ------------------------ | ------- | ---- | --------------------------------------------------------------------- |
| _(none)_ — NotFoundError | —       | 404  | `deactivate_bank_account`→`fiat_postgres_adapter.py:159` (rowcount 0) |

### `GET .../fiat/bank-accounts` / `.../platform-bank-accounts` / `.../configs` / `.../deposits` / `.../withdraws` — search_*

| Codes           | —             |
| --------------- | ------------- |
| _(none custom)_ | pure searches |

### `POST .../fiat/deposits/manual/receipt` — upload_manual_deposit_receipt

_(none custom)_ — `storage_logic` re-raises bare adapter exceptions only.

### `POST .../fiat/deposits/manual` — create_manual_deposit

| Code                                        | Display    | HTTP | Origin                                      |
| ------------------------------------------- | ---------- | ---- | ------------------------------------------- |
| `PLATFORM_BANK_ACCOUNT_NOT_FOUND`           | TOAST      | 404  | `:459`                                      |
| `PLATFORM_BANK_ACCOUNT_INVALID_FOR_DEPOSIT` | TOAST      | 400  | `:461`                                      |
| `FIAT_CONFIG_NOT_FOUND`                     | TOAST      | 404  | `_get_active_fiat_config:206`               |
| `FIAT_DEPOSIT_DISABLED`                     | TOAST      | 400  | `:467`                                      |
| `FIAT_DEPOSIT_BELOW_MINIMUM`                | VALIDATION | 400  | `:469`                                      |
| `THIS_DEPOSIT_REQUEST_EXISTS`               | ALERT      | 409  | `:496` (DatabaseConstraintError translated) |

> `ledger_logic.get_or_create_account` here **creates** if missing — no `LEDGER_ACCOUNT_NOT_FOUND`.

### `POST .../fiat/withdraws/instant/request` — request_instant_withdraw

| Code                                 | Display    | HTTP | Origin                                          |
| ------------------------------------ | ---------- | ---- | ----------------------------------------------- |
| `KYC_LIMITATION_CONFIG_NOT_FOUND`    | TOAST      | 404  | `_get_kyc_limitation_config:260`                |
| `FIAT_WITHDRAW_DISABLED_FOR_KYC`     | ACTION     | 403  | `:297`                                          |
| `FIAT_CONFIG_NOT_FOUND`              | TOAST      | 404  | `:206`                                          |
| `FIAT_WITHDRAW_DISABLED`             | TOAST      | 400  | `:301`                                          |
| `FIAT_WITHDRAW_BELOW_MINIMUM`        | VALIDATION | 400  | `:303`                                          |
| `FIAT_WITHDRAW_DAILY_LIMIT_EXCEEDED` | ALERT      | 400  | `:313`                                          |
| `LEDGER_ACCOUNT_NOT_FOUND`           | TOAST      | 404  | `ledger_logic.get_user_account_by_currency:941` |
| `FIAT_INSUFFICIENT_BALANCE`          | ALERT      | 400  | `:323`                                          |
| `PLATFORM_BANK_ACCOUNT_NOT_FOUND`    | TOAST      | 404  | `:248`                                          |
| `BANK_ACCOUNT_NOT_FOUND`             | TOAST      | 404  | `:333`                                          |
| `BANK_ACCOUNT_INACTIVE`              | ACTION     | 400  | `:335`                                          |
| `BANK_ACCOUNT_NOT_VERIFIED`          | ACTION     | 400  | `:337`                                          |

> Over-automatic-limit (`:314`) diverts status to `WAITING_FOR_ADMIN_APPROVAL` — it does **not** raise.

### `POST .../fiat/withdraws/instant/confirm` — confirm_instant_withdraw

Superset of `request` (re-runs `_prepare`) plus signature/TOTP/ledger-block:

| Code                                                      | Display | HTTP | Origin                                                                                                                                  |
| --------------------------------------------------------- | ------- | ---- | --------------------------------------------------------------------------------------------------------------------------------------- |
| _(all `request` rows above)_                              |         |      | `_prepare_instant_withdraw`                                                                                                             |
| _(none)_ — InvalidArgumentError("signature"/"nonce_code") | —       | 400  | `_decode_fiat_withdraw_signature:286,423,425,431`                                                                                       |
| `INVALID_TOTP_CODE`                                       | TOAST   | 400  | `auth_logic.verify_user_type_totp:1050` (skipped local)                                                                                 |
| _(none)_ — InvalidArgumentError("insufficient balance")   | —       | 400  | `block_fiat_withdraw_funds:1010` (ledger `InsufficientBalanceError` translated; reachable only if balance drops after the `:323` check) |

> `LEDGER_INSUFFICIENT_BALANCE` does **not** surface here — it is caught and re-raised as a bare `InvalidArgumentError`.

### `GET .../fiat/deposits/{fiat_deposit_uuid}` — get_fiat_deposit_detail → `FIAT_DEPOSIT_NOT_FOUND` (TOAST/404, `:613`)

### `GET .../fiat/withdraws/{fiat_withdraw_uuid}` — get_fiat_withdraw_detail → `FIAT_WITHDRAW_NOT_FOUND` (TOAST/404, `:629`)

---

## 5. OTC domain — `otc_service`

Routers: `public_routerV1` → `/api/v1` (no auth/common); `private_routerV1` → `/api/v1/users/{user_uuid}/otc` (auth + common).

### `GET /api/v1/configs/currencies` — get_currencies _(public)_ — _(none)_

### Private — **+ common**

| `METHOD /path` — logic                                                         | Codes                                                                                                                                                |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET .../markets/bases` — list_base_currencies                                 | _(none)_ — unknown-currency errors swallowed                                                                                                         |
| `POST .../markets/bases/{currency_type}/favorite` — add_favorite_currency      | _(none)_                                                                                                                                             |
| `DELETE .../markets/bases/{currency_type}/favorite` — remove_favorite_currency | _(none)_                                                                                                                                             |
| `GET .../markets/bases/{base}/quotes` — list_quotes_for_base                   | `OTC_MARKET_NOT_FOUND` (TOAST/404, `:302`)                                                                                                           |
| `GET .../markets/{base}/{quote}/quote` — get_quote                             | `OTC_MARKET_NOT_FOUND` (`:348`, conditional on cache-miss); `OTC_MARKET_INACTIVE` (`:350`, same); `PRICE_UNAVAILABLE` (TOAST/503, `PriceReader.get`) |
| `GET .../trades` — list_trades                                                 | _(none)_                                                                                                                                             |
| `GET .../trades/{trade_uuid}` — get_trade                                      | `OTC_TRADE_NOT_FOUND` (TOAST/404, `:1812`, incl. ownership mismatch)                                                                                 |

### `POST .../otc/trades` — create_trade

Synchronous path only; execution/settlement runs in `BackgroundTasks` `run_trade_execution`
(its ledger-transfer / provider / fee codes are **not** HTTP-surfaced).

| Code                                | Display    | HTTP | Origin                                                                                     |
| ----------------------------------- | ---------- | ---- | ------------------------------------------------------------------------------------------ |
| `OTC_QUOTE_INVALID`                 | ALERT      | 400  | `:457` (decode, broad catch), `:459` (subject), `:486` (DTO build)                         |
| `OTC_QUOTE_EXPIRED`                 | ALERT      | 400  | `:462`                                                                                     |
| `OTC_INVALID_AMOUNT`                | VALIDATION | 400  | `:491` (BUY), `:493` (SELL)                                                                |
| `OTC_MARKET_NOT_FOUND`              | TOAST      | 404  | `:513`; `_create_triangle_children:663,668` (TRIANGLE legs)                                |
| `OTC_MARKET_INACTIVE`               | TOAST      | 400  | `:515`                                                                                     |
| `OTC_INSUFFICIENT_PROVIDER_BALANCE` | TOAST      | 503  | `:609` (CROSS, no active provisions)                                                       |
| `OTC_LEG_PROVISION_NOT_CONFIGURED`  | TOAST      | 503  | `_create_triangle_children:742` (TRIANGLE leg)                                             |
| `LEDGER_INSUFFICIENT_BALANCE`       | ALERT      | 400  | `ledger_logic.block_funds`→`postgres_adapter.py:187`                                       |
| `LEDGER_ACCOUNT_NOT_FOUND`          | TOAST      | 404  | `ledger_logic.block_funds:285` (conditional — account is get-or-created immediately prior) |

> Conditional: `663/668/742` only when `strategy_type == TRIANGLE`; `609` only when `CROSS`.
> **Concurrency:** `create_trade` has no `ANOTHER_OTC_IS_PROCESSING` / CONFLICT handling. A
> concurrent block collision surfaces as the internal `OptimisticLockError` (no code) → generic 500.

---

## 6. Price domain — `price_service`

Router → `/api/v1/prices` (public; `responses=[InvalidArgumentError]`). All read from the
producer-published Redis cache via `PriceReader`. `PriceReader.get(...)` raises
`PriceUnavailableError` on miss/staleness; `PriceReader.price_in_usdt(...)` **swallows** misses → `0`.

| `METHOD /path` — logic                                                  | Codes                                                                                                             |
| ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `GET /api/v1/prices` — search_available_markets                         | _(none custom)_ — pure DB read                                                                                    |
| `GET /api/v1/prices/market-stats` — get_market_stats                    | `PRICE_UNAVAILABLE` (TOAST/503) via `_get_resolved_usdt_irr`→`PriceReader.get(USDT,IRR,MID)` (`:119/398/453/518`) |
| `GET /api/v1/prices/currencies` — get_bulk_currency_prices              | `PRICE_UNAVAILABLE` (TOAST/503) via `:119`                                                                        |
| `GET /api/v1/prices/sparkline/{currency_type}` — get_currency_sparkline | `MARKET_UNAVAILABLE` (TOAST/503) — `:662` (currency==IRR), `:672` (sparkline cache miss)                          |
| `GET /api/v1/prices/{base}/{quote}` — get_public_market_price           | `PRICE_UNAVAILABLE` (TOAST/503) — `PriceReader.get(...,BUY/SELL)` (`:172-175`)                                    |

> Crypto leg prices degrade silently to `0`; only the USDT/IRR MID rate is hard-required, hence
> `PRICE_UNAVAILABLE`. `MARKET_UNAVAILABLE` is reachable **only** from `get_currency_sparkline`.

---

## 7. Ledger domain — `ledger_service`

Router → `/api/v1/users/{user_uuid}/ledger` (auth + common). Reaches price only via `PriceReader`.

| `METHOD /path` — logic                                                   | Codes (beyond common)                                                                            |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| `GET .../balance/{currency_type}/{account_type}` — get_or_create_account | _(none)_ — get-or-**create**, never raises `LEDGER_ACCOUNT_NOT_FOUND`                            |
| `GET .../accounts` — list_user_accounts_with_valuation                   | `PRICE_UNAVAILABLE` (TOAST/503) — `_get_usdt_irr_price`→`PriceReader.get(USDT,IRR,MID)` (`:543`) |
| `GET .../stats` — get_portfolio_stats                                    | `PRICE_UNAVAILABLE` (`:636`)                                                                     |
| `GET .../allocation` — get_allocation                                    | `PRICE_UNAVAILABLE` (`:768`)                                                                     |
| `GET .../history` — get_portfolio_history                                | `PRICE_UNAVAILABLE` (`:892`; early empty-accounts return skips it)                               |

> All `LEDGER_*` codes (`ACCOUNT_NOT_FOUND`, `JOURNAL_ENTRY_NOT_FOUND`, `INVALID_JOURNAL_ENTRY_STATE`,
> `INSUFFICIENT_BALANCE`, `INSUFFICIENT_BLOCKED_BALANCE`) are raised only in transfer/block/journal
> methods invoked by OTC/fiat — **not** by any ledger endpoint (except `LEDGER_*` reached via
> OTC `create_trade` / fiat instant-withdraw, documented in §4–§5).

---

## 8. KYC domain — `kyc_service` (auth + common)

All Jibit provider failures funnel through `kyc_logic._map_jibit_error` (`:90-125`), which
translates the internal `JibitProviderError` into one of the codes below; raw provider errors
never reach the client.

| `METHOD /path` — logic                                        | Codes (beyond common)                                                                                                                                                                                                                                                                      |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `POST .../kyc/first` — first_kyc                              | `NATIONAL_CODE_ALREADY_EXISTS` (`:161,206`); `MISMATCH_NATIONAL_CODE` (`:175`, `_map:97`); `MISMATCH_NATIONAL_CODE_AND_BIRTHDATE` (`_map:103`); `MISMATCH_BANK_CARD_OWNERSHIP` (`_map:116`); `KYC_JIBIT_PROVIDER_ERROR` (`_map:118`); _(dynamic Jibit code, ALERT, variable)_ (`_map:125`) |
| `POST .../kyc/postal-code` — inquery_postal_code              | `MISMATCH_NATIONAL_CODE` / `…_AND_BIRTHDATE` / `MISMATCH_BANK_CARD_OWNERSHIP` / `KYC_JIBIT_PROVIDER_ERROR` / _(dynamic)_ — all via `_map_jibit_error:328` (which concrete code is **conditional** on the Jibit response)                                                                   |
| `POST .../kyc/address` — create_kyc_address_info              | _(none custom)_                                                                                                                                                                                                                                                                            |
| `POST .../kyc/national-card` — create_kyc_national_card_image | _(none custom)_                                                                                                                                                                                                                                                                            |
| `POST .../kyc/consent-document` — create_kyc_consent_document | _(none custom)_                                                                                                                                                                                                                                                                            |

> `verify_card_ownership`/`verify_sheba_ownership` direct raises (`:406,418,428,443`) and
> `InvalidKycTypeBasicError` are reached from **fiat** (`add_card`/`add_sheba`), not from KYC endpoints.

---

## 9. Content domain — `content_service` (public; `responses=[InvalidArgumentError, NotFoundError]`)

Router → `/api/v1/content`. `CONTENT_NOT_FOUND` is one code; `resource_type` is a label.

| `METHOD /path` — logic                                                        | Codes                                                                                                                                                                                                                                                     |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /content/categories` — list_categories                                   | _(none)_                                                                                                                                                                                                                                                  |
| `GET /content/categories/{slug}` — get_category_by_slug                       | `CONTENT_NOT_FOUND` (CoinCategory, `:230`)                                                                                                                                                                                                                |
| `GET /content/categories/{slug}/members` — list_category_members              | `CONTENT_NOT_FOUND` (`:230`)                                                                                                                                                                                                                              |
| `GET /content/categories/{slug}/articles` — list_category_articles            | `CONTENT_NOT_FOUND` (`:230`)                                                                                                                                                                                                                              |
| `GET /content/categories/{slug}/faqs` — list_category_faqs                    | `CONTENT_NOT_FOUND` (`:230`)                                                                                                                                                                                                                              |
| `GET /content/articles` — list_global_articles                                | _(none)_                                                                                                                                                                                                                                                  |
| `GET /content/articles/{article_uuid}` — get_article                          | `CONTENT_NOT_FOUND` (CoinArticle, `:335`)                                                                                                                                                                                                                 |
| `GET /content/faqs` — list_global_faqs                                        | _(none)_                                                                                                                                                                                                                                                  |
| `GET /content/faqs/{faq_uuid}` — get_faq                                      | `CONTENT_NOT_FOUND` (CoinFaq, `:375`)                                                                                                                                                                                                                     |
| `GET /content/coins/{currency_type}/description` — get_coin_description       | `CONTENT_INVALID_CURRENCY_TYPE` (`:101`); `CONTENT_NOT_FOUND` (CoinDescription, `:441`)                                                                                                                                                                   |
| `GET /content/coins/{currency_type}/articles` — list_coin_articles            | `CONTENT_INVALID_CURRENCY_TYPE` (`:101`)                                                                                                                                                                                                                  |
| `GET /content/coins/{currency_type}/faqs` — list_coin_faqs                    | `CONTENT_INVALID_CURRENCY_TYPE` (`:101`)                                                                                                                                                                                                                  |
| `GET /content/coins/{currency_type}/similar` — list_similar_coins             | `CONTENT_INVALID_CURRENCY_TYPE` (`:101`)                                                                                                                                                                                                                  |
| `GET /content/coins/{currency_type}/page` — get_coin_page_bundle              | `CONTENT_INVALID_CURRENCY_TYPE` (`:101`)                                                                                                                                                                                                                  |
| `GET /content/coins/{currency_type}/market-summary` — get_coin_market_summary | `CONTENT_INVALID_CURRENCY_TYPE` (`:101`); `CONTENT_NOT_FOUND` (CoinMarketSummary, `:525`); `**PRICE_UNAVAILABLE`** (TOAST/503) inherited from `price_logic.get_market_stats` (conditional). Sparkline `MarketUnavailableError` is **swallowed** (`:536`). |
| `GET /content/markets-overview` — get_markets_overview                        | `CONTENT_NOT_FOUND` (CoinCategory, only when `category` query set, conditional); `**PRICE_UNAVAILABLE`** inherited from `get_market_stats` (conditional)                                                                                                  |
| `GET /content/otc/bases` — list_public_otc_bases                              | OTC-domain codes (delegates to `OTCLogic`)                                                                                                                                                                                                                |
| `GET /content/otc/bases/{base}/quotes` — list_public_otc_quotes_for_base      | OTC-domain codes                                                                                                                                                                                                                                          |
| `GET /content/otc/quote/{base}/{quote}` — get_public_otc_quote                | OTC-domain codes (`get_quote`: `OTC_MARKET_*`, `PRICE_UNAVAILABLE`)                                                                                                                                                                                       |
| `GET /content/otc/popular-currencies` — get_popular_currencies                | OTC-domain codes                                                                                                                                                                                                                                          |
| `GET /content/site/{content_key}` — get_site_content                          | `CONTENT_NOT_FOUND` (SiteContent, `:724`)                                                                                                                                                                                                                 |

---

## 10. UI-element / Notification / Admin / File

### `GET /api/v1/ui-elements` — list_ui_elements _(public)_ — _(none)_; pure read.

### Notification — `notification_service` (auth + common)

| `METHOD /path` — logic                                            | Codes                                                      |
| ----------------------------------------------------------------- | ---------------------------------------------------------- |
| `GET .../notifications` — list_user_notifications                 | _(none custom)_                                            |
| `PATCH .../notifications/{notification_uuid}/read` — mark_as_read | _(none)_ — NotFoundError from repo if row missing (common) |
| `PATCH .../notifications/read-all` — mark_all_as_read             | _(none custom)_                                            |

> `NOTIFICATION_USER_NOT_FOUND` is raised only in `create_notification` (internal emit, swallowed) — **not** reachable from these endpoints.

### `GET /api/v1/configs/startup` — get_startup_config _(admin, no auth)_ — _(none custom)_; `admin_logic.py:65`.

### File — `file_service` — **NOT MOUNTED**

`file_service.routerV1` is never `include_router`'d in `dispatcher.py`. All five endpoints
(`create_file`, `get_file`, `search_files`, `update_file`, `delete_file`) are **defined but
unreachable (dead)**. `FileLogic` raises no custom codes regardless.

---

## 11. Non-HTTP entry points (reachable codes, informational)

These are not HTTP endpoints; listed because they are the _only_ callers of several codes.

| Caller                                                                 | Codes it can raise (not HTTP-surfaced)                                                                                                                                                                         |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fiat` schedulers (`submit_withdraw_to_jibit`, `inquire_withdraw`)     | `WITHDRAW_VERSION_CONFLICT`, plus translated `JibitFiatProviderError` handling; `FIAT_WITHDRAW_NOT_FOUND` (`:883,997`)                                                                                         |
| OTC background `run_trade_execution` (`_finalize_trade`, `_execute_`*) | `LEDGER_JOURNAL_ENTRY_NOT_FOUND`, `LEDGER_INVALID_JOURNAL_ENTRY_STATE`, `LEDGER_INSUFFICIENT_BLOCKED_BALANCE`; bare `InvalidArgumentError` (`ledger_logic.py:412`) — all swallowed/parked, never HTTP-surfaced |
| price producer (`strategies.py`)                                       | `ProviderUnavailableError` (internal), `ValueError`                                                                                                                                                            |
| `notification` emit flows                                              | `NOTIFICATION_USER_NOT_FOUND` (swallowed via `capture_exception`)                                                                                                                                              |

---

## 12. Code gaps / inconsistencies

### 12.1 Bare ArchiPy raises carrying NO custom code (CODE GAPS)

| Location                                                                                      | Base class               | Reaches endpoint(s)                                                                           |
| --------------------------------------------------------------------------------------------- | ------------------------ | --------------------------------------------------------------------------------------------- |
| `auth_logic.py:234` `NotFoundError("UserEntity")`, `:237` `InvalidArgumentError("user_uuid")` | NotFound/InvalidArgument | `POST /auth/verify-totp`                                                                      |
| `auth_logic.py:959,963,1034,1111,1115` `InvalidArgumentError("signature")`                    | InvalidArgument          | `PATCH /auth/forgot-password/set-new-password`, `PATCH /users/{u}/change-password/confirm`    |
| `fiat_logic.py:286,423,431` `InvalidArgumentError("signature")`, `:425` `("nonce_code")`      | InvalidArgument          | `POST /users/{u}/fiat/withdraws/instant/confirm`                                              |
| `fiat_logic.py:1193` `NotFoundError("UserEntity")`                                            | NotFound                 | `GET /users/{u}/limitations`                                                                  |
| `ledger_logic.py:1010` `InvalidArgumentError(detail="insufficient balance")`                  | InvalidArgument          | `POST /users/{u}/fiat/withdraws/instant/confirm` (masks ledger `LEDGER_INSUFFICIENT_BALANCE`) |
| `ledger_logic.py:412` `InvalidArgumentError(...)`                                             | InvalidArgument          | OTC `create_trade` **background task only** — not HTTP-surfaced                               |
| `referral_logic.py:60` `raise ValueError(...)`                                                | → 500 UnknownError       | not reached by any endpoint (signup-flow path)                                                |
| `auth_logic.py:215` `InvalidArgumentError("totp")`                                            | InvalidArgument          | **dead** — `_verify_totp` call site commented out (`:188`)                                    |

> Adapter-origin `NotFoundError` (no code) propagates to many "get-by-id" endpoints (user/profile/
> notification) and is absorbed by `common_private_response` without a custom code.

### 12.2 Declaration drift (`responses=` does NOT match reality)

- `**GET /users/{u}/events/{event_uuid}`** declares `NotFoundError` but returns a **pydantic 500**:
  adapter returns `None` → `UserEventOutputDTOV1.model_validate(None)` (`profile_logic.py:371`).
  The intended `USER_EVENT_NOT_FOUND` is never raised.
- `**GET /users/{u}/features`, `/restrictions/status`, `/events`, `/referrals`, `/referral-configs`,
  `/referrals/validate`** declare `NotFoundError` but the traced path never raises it.
- **KYC `first_kyc`** can return `MISMATCH_BANK_CARD_OWNERSHIP`, `KYC_JIBIT_PROVIDER_ERROR`, and the
  dynamic `JibitAdapterError` at runtime, none of which are in its declared `responses=`
  (only `NotFound, InvalidArgument, NationalCodeAlreadyExists, NationalIdMismatch, NationalIdBirthDateMismatch`).
  `inquery_postal_code` declares only `NotFound, InvalidArgument` yet can return all five Jibit-mapped codes.
- **OTC `get_quote`/`create_trade`** can return `PRICE_UNAVAILABLE` / `OTC_*` / `LEDGER_*` codes;
  `otc.public_routerV1` and `otc.private_routerV1` attach no per-endpoint `responses=` describing them.
- **Content `market-summary` / `markets-overview`** can return `PRICE_UNAVAILABLE` (503) via
  `get_market_stats`; the router declares only `InvalidArgumentError, NotFoundError`.
- `**expire_session**` declares `AuthInvalidTokenError` in `responses` but neither handler nor logic raises it on that path.
- `**admin /configs/startup**` advertises `common_private_response` (incl. 401) but has **no auth dependency**.

### 12.3 Exception classes defined but never raised (dead)

| Class                                                                                                                                    | Code                                           | Note                                                |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | --------------------------------------------------- |
| AuthPasswordTooShortError                                                                                                                | `PASSWORD_TOO_SHORT`                           | zero raise sites                                    |
| InvalidCredentialsError                                                                                                                  | _(no code)_                                    | superseded by `AuthInvalidCredentialsError`         |
| FiatWithdrawAutomaticDailyLimitExceededError                                                                                             | `FIAT_WITHDRAW_AUTOMATIC_DAILY_LIMIT_EXCEEDED` | over-limit branch diverts to admin approval instead |
| WithdrawRetryCapExceededError                                                                                                            | `WITHDRAW_RETRY_CAP_EXCEEDED`                  | retry-cap branches route to admin, never raise      |
| InsufficientBlockedBalanceError                                                                                                          | `LEDGER_INSUFFICIENT_BLOCKED_BALANCE`          | not imported/raised in `ledger_logic.py`            |
| UserEventNotFoundError                                                                                                                   | `USER_EVENT_NOT_FOUND`                         | never raised (see §12.2 — 500 instead)              |
| UnsupportedProviderError                                                                                                                 | `UNSUPPORTED_PROVIDER`                         | no raise site on any traced path                    |
| ProviderUnavailableError / ProviderReconciliationUnknownError / PriceCacheError / PriceException / LedgerException / OptimisticLockError | _(internal)_                                   | by design never surface to API                      |

### 12.4 `ErrorMessageType` members never wired to any exception class (dead codes)

Defined in `error_types.py`, referenced by **no** exception class and raised nowhere:

`CustomErrorMessageType` (23 of 29 members are orphaned):
`FiatDepositInactive`, `DepositServiceBankAccountInactive`, `FiatWithdrawInactive`,
`WithdrawServiceBankAccountInactive`, `ApproveFiatTransferProhibited`, `RejectFiatTransferProhibited`,
`CryptoWithdrawInactive`, `ApproveCryptoTransferProhibited`, `RejectCryptoTransferProhibited`,
`UpdateCryptoTransferProhibited`, `MISSING_NATIONAL_CODE`, `MISSING_BIRTH_DATE`, `NOT_VERIFIED`,
`INVALID_KYC_TYPE_NOT_THREE`, `NOT_ACTIVE`, `INVALID_USER_TYPE`, `INSUFFICIENT_BUYER_QUOTE_BALANCE_BUY`,
`INSUFFICIENT_SELLER_BASE_BALANCE_BUY`, `INSUFFICIENT_SELLER_BASE_BALANCE_SELL`,
`INSUFFICIENT_BUYER_QUOTE_BALANCE_SELL`, `ANOTHER_OTC_IS_PROCESSING`,
`ChangeFiatDepositMethodTypeProhibited`, `MARKET_IS_CLOSED`.

> Only 6 `CustomErrorMessageType` members are live, all in KYC: `NATIONAL_CODE_ALREADY_EXISTS`,
> `MISMATCH_NATIONAL_CODE`, `MISMATCH_NATIONAL_CODE_AND_BIRTHDATE`, `MISMATCH_BANK_CARD_OWNERSHIP`,
> `INVALID_KYC_TYPE_BASIC`, `KYC_JIBIT_PROVIDER_ERROR`. Notably the OTC user-balance codes
> (`INSUFFICIENT_*_BALANCE_`*), `ANOTHER_OTC_IS_PROCESSING`, and `MARKET_IS_CLOSED` are **all dead** —
> OTC balance shortfalls surface as `LEDGER_INSUFFICIENT_BALANCE`, market-inactive as
> `OTC_MARKET_INACTIVE`, and there is no concurrency-conflict code.

### 12.5 Statically-unreachable raises (conditional/dead branches)

- `ACCOUNT_RESTRICTED` (`auth_logic.py:317`, login): `check_user_restrictions` is a TODO stub
  returning `(False, None, None)` (`user_logic.py:221`) — the raise never fires.
- `LEDGER_ACCOUNT_NOT_FOUND` in OTC `create_trade` (`block_funds:285`): the account is
  get-or-created immediately before the block, so reachable only on a race.

---

## 13. Coverage cross-check

Every code in `error_types.py` is accounted for: it appears in ≥1 endpoint section, in the
common section, in the non-HTTP table (§11), or in the dead lists (§12.3/§12.4/§12.5).

| `*ErrorMessageType`          | total | HTTP-reachable                                                | common/middleware   | non-HTTP only                                         | dead/unreachable                                                                                              |
| ---------------------------- | ----- | ------------------------------------------------------------- | ------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| CustomErrorMessageType       | 29    | 6 (KYC)                                                       | —                   | —                                                     | 23 (§12.4)                                                                                                    |
| OTCErrorMessageType          | 8     | 8                                                             | —                   | —                                                     | 0                                                                                                             |
| PriceErrorMessageType        | 3     | 2 (`MARKET_UNAVAILABLE`, `PRICE_UNAVAILABLE`)                 | —                   | —                                                     | 1 (`UNSUPPORTED_PROVIDER`)                                                                                    |
| AuthErrorMessageType         | 13    | 11                                                            | 1 (`TOKEN_EXPIRED`) | —                                                     | 1 (`ACCOUNT_RESTRICTED`, §12.5)                                                                               |
| PasswordErrorMessageType     | 1     | 0                                                             | —                   | —                                                     | 1 (`PASSWORD_TOO_SHORT`)                                                                                      |
| FiatErrorMessageType         | 22    | 18                                                            | —                   | 1 (`WITHDRAW_VERSION_CONFLICT`)                       | 2 (`…AUTOMATIC_DAILY_LIMIT…`, `WITHDRAW_RETRY_CAP_EXCEEDED`); 1 dup (`WITHDRAW_VERSION_CONFLICT` is non-HTTP) |
| LedgerErrorMessageType       | 5     | 2 (`LEDGER_ACCOUNT_NOT_FOUND`, `LEDGER_INSUFFICIENT_BALANCE`) | —                   | 2 (`…JOURNAL_ENTRY…`, `…INVALID_JOURNAL_ENTRY_STATE`) | 1 (`…INSUFFICIENT_BLOCKED_BALANCE`)                                                                           |
| UserErrorMessageType         | 4     | 3                                                             | —                   | —                                                     | 1 (`USER_EVENT_NOT_FOUND`)                                                                                    |
| NotificationErrorMessageType | 1     | 0                                                             | —                   | 1 (`NOTIFICATION_USER_NOT_FOUND`)                     | —                                                                                                             |
| ContentErrorMessageType      | 2     | 2                                                             | —                   | —                                                     | 0                                                                                                             |

Plus the **dynamic** Jibit code surface (`JibitFiatErrorType` / `JibitErrorType`, ~70 string codes)
emitted verbatim by `JibitAdapterError` on KYC `first_kyc`/`inquery_postal_code` and fiat
`add_card`/`add_sheba` — these are passthrough provider codes, not enum members.

---

_Generated by static call-graph tracing. No application code was modified. Cross-checked against
the dispatcher router wiring, the `responses=` decorators, and a re-read of `user_login`,
`create_trade`, and `get_coin_market_summary`._
