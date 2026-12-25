"use client";

/**
 * Create a passkey: form (password, device name) → prompt (the browser's
 * sheet is up, then the server saves it) → success. Orchestration
 * (verify-password → begin → create → finish, one retry on an expired temp
 * token) is `usePasskeys().enroll`; its `onPhase` moves this sheet along.
 *
 * A dismissed browser sheet comes back to the form with the password kept and
 * says so, so a retry is one tap. "Already registered" is not auto-replaced
 * the way the biometric page does it: a user can legitimately hold several
 * passkeys.
 */
import React, { useCallback, useState } from "react";
import { BadgeCheck } from "lucide-react";

import { getApiErrorMessage } from "@nargold/data";
import {
  Button,
  cn,
  Field,
  FieldLabel,
  Input,
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  Spinner,
} from "@nargold/uikit";

import { DrawerOrModal } from "@/components/drawer-or-modal";
import {
  passkeyMessages as m,
  PasskeyDeviceIcon,
  passkeyDeviceName,
  type PasskeyEnrollOutcome,
  type PasskeyEnrollPhase,
} from "@/lib/passkey";

import { PasskeyRow } from "./passkey-list";
import { PasskeyNotice, type PasskeyNoticeTone } from "./passkey-notice";
import { PasskeyPasswordField } from "./passkey-password-field";
import { PasskeyPromptView } from "./passkey-prompt-view";

const DEVICE_NAME_MAX_LENGTH = 64;
const DEVICE_NAME_ID = "profile-security-passkey-enroll-input-device-name";

type Step = "form" | "prompt" | "success";

const STEPS: ReadonlyArray<{ key: Step; label: string }> = [
  { key: "form", label: m.enroll.stepPassword },
  { key: "prompt", label: m.enroll.stepConfirm },
  { key: "success", label: m.enroll.stepDone },
];

/** Three bars under the title: where the user is in password → device → done. */
function EnrollSteps({ step }: { step: Step }) {
  const current = STEPS.findIndex((item) => item.key === step);
  return (
    <ol
      className="flex gap-2"
      aria-label={m.enroll.stepLabel
        .replace("{current}", (current + 1).toLocaleString("fa-IR"))
        .replace("{total}", STEPS.length.toLocaleString("fa-IR"))}
    >
      {STEPS.map((item, index) => (
        <li
          key={item.key}
          className="flex flex-1 flex-col gap-1.5"
          aria-current={index === current ? "step" : undefined}
        >
          <span
            className={cn(
              "h-1 rounded-full transition-colors duration-300",
              index <= current ? "bg-brand" : "bg-muted",
            )}
          />
          <span
            className={cn(
              "text-[11px] leading-4",
              index === current ? "font-semibold text-foreground" : "text-muted-foreground",
            )}
          >
            {item.label}
          </span>
        </li>
      ))}
    </ol>
  );
}

interface Notice {
  tone: PasskeyNoticeTone;
  message: string;
  /** Already registered: offer to replace the device's passkey, or look at the list. */
  offerReplace?: boolean;
}

interface PasskeyEnrollSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  enroll: (input: {
    password: string;
    deviceName: string;
    replace?: boolean;
    onPhase?: (phase: PasskeyEnrollPhase) => void;
  }) => Promise<PasskeyEnrollOutcome>;
  /** Server kill switch: the page hides the add button and explains. */
  onDisabled: () => void;
}

function defaultDeviceName(): string {
  return typeof navigator === "undefined" ? "" : passkeyDeviceName(navigator.userAgent);
}

export function PasskeyEnrollSheet({
  open,
  onOpenChange,
  enroll,
  onDisabled,
}: PasskeyEnrollSheetProps) {
  const [step, setStep] = useState<Step>("form");
  const [phase, setPhase] = useState<PasskeyEnrollPhase | null>(null);
  const [password, setPassword] = useState("");
  const [deviceName, setDeviceName] = useState(defaultDeviceName);
  const [isEditingName, setIsEditingName] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [savedName, setSavedName] = useState("");
  const [savedAt, setSavedAt] = useState("");
  const [didReplace, setDidReplace] = useState(false);

  const isBusy = phase !== null;
  const submitLabel = notice?.tone === "info" ? m.enroll.retry : m.enroll.submit;

  const reset = useCallback(() => {
    setStep("form");
    setPhase(null);
    setPassword("");
    setPasswordError(null);
    setNotice(null);
    setIsEditingName(false);
    setDidReplace(false);
  }, []);

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!next && isBusy) return;
      if (!next) reset();
      onOpenChange(next);
    },
    [isBusy, onOpenChange, reset],
  );

  const handlePhase = useCallback((next: PasskeyEnrollPhase) => {
    setPhase(next);
    if (next !== "verifying") setStep("prompt");
  }, []);

  const handleSubmit = useCallback(
    async (replace = false) => {
      if (!password || isBusy) return;
      setPasswordError(null);
      setNotice(null);

      const outcome = await enroll({
        password,
        deviceName,
        replace,
        onPhase: handlePhase,
      });
      setPhase(null);

      if (outcome.status === "ok") {
        setSavedName(outcome.credential.device_name || deviceName.trim());
        setSavedAt(outcome.credential.created_at ?? new Date().toISOString());
        setDidReplace(outcome.replacedCredentialUuid !== undefined);
        setPassword("");
        setStep("success");
        return;
      }

      setStep("form");
      if (outcome.status === "cancelled") {
        setNotice({ tone: "info", message: m.enroll.cancelled });
        return;
      }
      switch (outcome.reason) {
        case "invalid_password":
          setPasswordError(getApiErrorMessage(outcome.error, "fa", m.enroll.invalidPassword));
          return;
        case "already_registered":
          setNotice({
            tone: "warning",
            message: m.enroll.alreadyRegistered,
            offerReplace: true,
          });
          return;
        case "disabled":
          reset();
          onOpenChange(false);
          onDisabled();
          return;
        case "unsupported":
          setNotice({ tone: "error", message: m.enroll.unsupported });
          return;
        case "unknown":
          setNotice({
            tone: "error",
            message: outcome.error
              ? getApiErrorMessage(outcome.error, "fa", m.enroll.failed)
              : m.enroll.failed,
          });
      }
    },
    [deviceName, enroll, handlePhase, isBusy, onDisabled, onOpenChange, password, reset],
  );

  return (
    <DrawerOrModal
      open={open}
      onOpenChange={handleOpenChange}
      title={m.enroll.title}
      dismissible={!isBusy}
      dialogContentClassName="max-w-[382px]"
    >
      <div className="flex flex-col gap-5" dir="rtl">
        <EnrollSteps step={step} />

        {step === "prompt" && (
          <div className="motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2">
            <PasskeyPromptView isFinishing={phase === "finishing"} />
          </div>
        )}

        {step === "success" && (
          <div className="flex flex-col gap-5 motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2">
            {/* overflow-hidden keeps the glow inside the sheet; its radius
                equals the top padding, so nothing is cut. */}
            <div className="relative flex flex-col items-center overflow-hidden pt-8 text-center">
              <div className="relative">
                <div
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-1/2 size-32 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(34,197,94,0.22),transparent)]"
                />
                <BadgeCheck
                  className="relative size-16 text-green-500 motion-safe:animate-in motion-safe:duration-300 motion-safe:zoom-in-75"
                  strokeWidth={0.75}
                  aria-hidden
                />
              </div>
              <h2
                className="relative mt-4 text-xl font-bold tracking-[-0.6px] text-foreground"
                role="status"
              >
                {didReplace ? m.enroll.replacedTitle : m.enroll.successTitle}
              </h2>
              <p className="relative mt-2 max-w-[280px] text-sm leading-6 text-muted-foreground">
                {m.enroll.successDescription}
              </p>
            </div>
            <div className="rounded-2xl border border-border/60 bg-card">
              <PasskeyRow
                name={savedName || m.unnamed}
                isThisDevice
                lastUsedAt={null}
                createdAt={savedAt}
                className="pe-3"
                standalone
              />
            </div>
            <p className="text-xs leading-5 text-muted-foreground">{m.enroll.successHint}</p>
            <Button
              type="button"
              size="lg"
              className="h-12 w-full text-base font-semibold"
              onClick={() => handleOpenChange(false)}
              data-attr="profile-security-passkey-enroll-btn-done"
              id="profile-security-passkey-enroll-btn-done"
            >
              {m.enroll.done}
            </Button>
          </div>
        )}

        {step === "form" && (
          <form
            className="flex flex-col gap-5 motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in-0"
            onSubmit={(e) => {
              e.preventDefault();
              void handleSubmit();
            }}
          >
            <p className="text-xs leading-5 text-muted-foreground">{m.enroll.reason}</p>

            <PasskeyPasswordField
              label={m.enroll.passwordLabel}
              value={password}
              onChange={setPassword}
              error={passwordError}
              disabled={isBusy}
              idPrefix="enroll"
            />

            {isEditingName ? (
              <Field className="gap-2">
                <FieldLabel className="text-sm font-medium" htmlFor={DEVICE_NAME_ID}>
                  {m.enroll.deviceNameLabel}
                </FieldLabel>
                <Input
                  value={deviceName}
                  onChange={(e) => setDeviceName(e.target.value)}
                  maxLength={DEVICE_NAME_MAX_LENGTH}
                  className="h-10 text-start"
                  dir="ltr"
                  autoComplete="off"
                  // eslint-disable-next-line jsx-a11y/no-autofocus -- the field only appears after the user taps "edit"; focus follows that tap
                  autoFocus
                  disabled={isBusy}
                  id={DEVICE_NAME_ID}
                  data-attr={DEVICE_NAME_ID}
                />
              </Field>
            ) : (
              <Item
                variant="muted"
                size="sm"
                className="flex-nowrap gap-3 rounded-xl py-1 ps-3 pe-1"
              >
                <ItemMedia>
                  <PasskeyDeviceIcon
                    deviceName={deviceName}
                    className="size-4 text-muted-foreground"
                  />
                </ItemMedia>
                <ItemContent className="min-w-0 gap-0">
                  <ItemDescription className="text-[11px]">
                    {m.enroll.deviceNameLabel}
                  </ItemDescription>
                  <ItemTitle className="w-full min-w-0">
                    <span className="truncate">
                      <bdi>{deviceName || m.unnamed}</bdi>
                    </span>
                  </ItemTitle>
                </ItemContent>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-11 shrink-0 px-3 text-xs"
                  onClick={() => setIsEditingName(true)}
                  disabled={isBusy}
                  data-attr="profile-security-passkey-enroll-btn-edit-device-name"
                  id="profile-security-passkey-enroll-btn-edit-device-name"
                >
                  {m.enroll.editName}
                </Button>
              </Item>
            )}

            {notice && (
              <PasskeyNotice tone={notice.tone}>
                {notice.message}
                {notice.offerReplace && (
                  <>
                    <span className="mt-1 block">{m.enroll.replaceHint}</span>
                    <Button
                      type="button"
                      variant="link"
                      className="mt-1 block h-auto p-0 text-xs font-semibold text-inherit underline"
                      onClick={() => handleOpenChange(false)}
                      data-attr="profile-security-passkey-enroll-btn-show-list"
                      id="profile-security-passkey-enroll-btn-show-list"
                    >
                      {m.enroll.showList}
                    </Button>
                  </>
                )}
              </PasskeyNotice>
            )}

            {notice?.offerReplace ? (
              <Button
                type="button"
                size="lg"
                className="h-12 w-full text-base font-semibold"
                disabled={!password || isBusy}
                onClick={() => void handleSubmit(true)}
                data-attr="profile-security-passkey-enroll-btn-replace"
                id="profile-security-passkey-enroll-btn-replace"
              >
                {isBusy ? <Spinner className="h-4 w-4" /> : m.enroll.replace}
              </Button>
            ) : (
              <Button
                type="submit"
                size="lg"
                className="h-12 w-full text-base font-semibold"
                disabled={!password || isBusy}
                data-attr="profile-security-passkey-enroll-btn-submit"
                id="profile-security-passkey-enroll-btn-submit"
              >
                {isBusy ? <Spinner className="h-4 w-4" /> : submitLabel}
              </Button>
            )}
          </form>
        )}
      </div>
    </DrawerOrModal>
  );
}
