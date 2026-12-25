"use client";

import { useState, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCheck, TriangleAlert, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import {
  getApiErrorDetail,
  getApiErrorMessage,
  useApiRouterTypeCONTACTSubmitContactMessage,
  type ContactMessageSubmitRestInputDTOV1,
} from "@nargold/data";
import { useLanguage } from "@nargold/i18n";
import {
  Button,
  cn,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Spinner,
  Textarea,
} from "@nargold/uikit";
import { digitsOnly } from "@nargold/utils";

import { CONTACT_FORM_ID } from "./constants";

const GENERIC_ERROR = "ارسال پیام با خطا مواجه شد. لطفا دوباره تلاش کنید!";

// Limits mirror ContactMessageSubmitRestInputDTOV1.
const contactSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(1, "نام و نام خانوادگی اجباری است")
    .min(2, "نام و نام خانوادگی باید حداقل ۲ کاراکتر باشد")
    .max(150, "نام و نام خانوادگی حداکثر ۱۵۰ کاراکتر است")
    .regex(/^[\p{L}\s\u200c]+$/u, "نام و نام خانوادگی فقط می‌تواند شامل حروف باشد"),
  phone_number: z
    .string()
    .min(1, "شماره تماس اجباری است")
    .startsWith("09", "شماره تماس باید با ۰۹ شروع شود")
    .length(11, "شماره تماس باید ۱۱ رقم باشد"),
  message: z
    .string()
    .trim()
    .min(1, "متن پیام اجباری است")
    .min(10, "متن پیام باید حداقل ۱۰ کاراکتر باشد")
    .max(2000, "متن پیام حداکثر ۲۰۰۰ کاراکتر است"),
}) satisfies z.ZodType<ContactMessageSubmitRestInputDTOV1>;

type ContactFormValues = z.infer<typeof contactSchema>;

const FIELD_NAMES = Object.keys(contactSchema.shape) as (keyof ContactFormValues)[];

type SubmitStatus = { type: "success" } | { type: "error"; message: string } | null;

const ClearButton = ({ visible, onClick }: { visible: boolean; onClick: () => void }) =>
  visible ? (
    <button
      type="button"
      aria-label="پاک کردن"
      onClick={onClick}
      className="absolute top-1/2 left-3 flex size-4 -translate-y-1/2 items-center justify-center text-foreground transition-opacity hover:opacity-70"
    >
      <X className="size-4" />
    </button>
  ) : null;

const StatusMessage = ({
  className,
  icon,
  children,
}: {
  className: string;
  icon: ReactNode;
  children: ReactNode;
}) => (
  <p role="status" className={cn("flex items-center gap-2 text-sm leading-5", className)}>
    <span className="shrink-0">{icon}</span>
    {children}
  </p>
);

const ContactForm = () => {
  const { locale } = useLanguage();
  const [status, setStatus] = useState<SubmitStatus>(null);
  const submitMutation = useApiRouterTypeCONTACTSubmitContactMessage();

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { full_name: "", phone_number: "", message: "" },
    mode: "onTouched",
  });

  const onSubmit = (values: ContactFormValues) => {
    setStatus(null);
    submitMutation.mutate(
      { data: values },
      {
        onSuccess: () => {
          form.reset();
          setStatus({ type: "success" });
        },
        onError: (error) => {
          const detail = getApiErrorDetail(error);
          const argument = (detail as { argument?: string } | undefined)?.argument;
          const message = getApiErrorMessage(error, locale, GENERIC_ERROR);

          if (argument && FIELD_NAMES.includes(argument as keyof ContactFormValues)) {
            form.setError(argument as keyof ContactFormValues, { message });
            return;
          }
          setStatus({ type: "error", message });
        },
      },
    );
  };

  const isSubmitting = submitMutation.isPending;

  return (
    <section id={CONTACT_FORM_ID} className="w-full scroll-mt-24 px-4 py-8">
      <div className="mx-auto flex w-full max-w-[1040px] flex-col items-center gap-2.5">
        <div className="flex w-full flex-col items-center gap-3 text-center text-foreground lg:gap-5">
          <h2 className="text-2xl leading-8 font-bold tracking-tight lg:text-3xl lg:leading-9">
            فرم تماس با ما
          </h2>
          <p className="text-sm leading-6 font-medium">
            با پر کردن این فرم پشتیبانان ما در اولین فرصت پاسخگوی شما خواهند بود.
          </p>
        </div>

        <Form {...form}>
          <form
            // POST so a submit before hydration never puts name and phone in the URL.
            method="post"
            noValidate
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex w-full flex-col gap-8 py-6 lg:px-32 lg:py-8"
          >
            <div className="flex flex-col gap-[18px]">
              <div className="flex flex-col gap-4 lg:flex-row lg:gap-6">
                <FormField
                  control={form.control}
                  name="full_name"
                  render={({ field, fieldState }) => (
                    <FormItem className="flex-1 gap-2 space-y-0">
                      <FormLabel className="text-sm leading-5 font-medium text-foreground">
                        نام و نام خانوادگی
                      </FormLabel>
                      <div className="relative">
                        <FormControl>
                          <Input
                            {...field}
                            autoComplete="name"
                            maxLength={150}
                            placeholder="نام و نام خانوادگی خود را وارد کنید"
                            className="pl-9 placeholder:text-muted-foreground aria-invalid:border-destructive"
                          />
                        </FormControl>
                        <ClearButton
                          visible={!!field.value}
                          onClick={() => form.setValue("full_name", "", { shouldValidate: true })}
                        />
                      </div>
                      <FormMessage className="text-xs leading-4 font-normal">
                        {fieldState.error?.message}
                      </FormMessage>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone_number"
                  render={({ field, fieldState }) => (
                    <FormItem className="flex-1 gap-2 space-y-0">
                      <FormLabel className="text-sm leading-5 font-medium text-foreground">
                        شماره تماس
                      </FormLabel>
                      <div className="relative">
                        <FormControl>
                          <Input
                            {...field}
                            onChange={(event) => field.onChange(digitsOnly(event.target.value))}
                            type="tel"
                            inputMode="numeric"
                            autoComplete="tel"
                            maxLength={11}
                            placeholder="شماره تماس خود را وارد کنید"
                            className="pl-9 text-right placeholder:text-muted-foreground aria-invalid:border-destructive"
                          />
                        </FormControl>
                        <ClearButton
                          visible={!!field.value}
                          onClick={() =>
                            form.setValue("phone_number", "", { shouldValidate: true })
                          }
                        />
                      </div>
                      <FormMessage className="text-xs leading-4 font-normal">
                        {fieldState.error?.message}
                      </FormMessage>
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="message"
                render={({ field, fieldState }) => (
                  <FormItem className="gap-2 space-y-0">
                    <FormLabel className="text-sm leading-5 font-medium text-foreground">
                      متن پیام
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        maxLength={2000}
                        placeholder="متن پیام خود را وارد کنید"
                        className="h-32 resize-none placeholder:text-muted-foreground aria-invalid:border-destructive"
                      />
                    </FormControl>
                    <FormMessage className="text-xs leading-4 font-normal">
                      {fieldState.error?.message}
                    </FormMessage>
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
              {isSubmitting ? <Spinner /> : "ارسال پیام"}
            </Button>

            {status?.type === "success" && (
              <StatusMessage className="text-success" icon={<CheckCheck className="size-5" />}>
                پیام شما را دریافت کردیم. پس از بررسی، پاسخ آن به‌زودی ارسال خواهد شد.
              </StatusMessage>
            )}
            {status?.type === "error" && (
              <StatusMessage className="text-amber-500" icon={<TriangleAlert className="size-5" />}>
                {status.message}
              </StatusMessage>
            )}
          </form>
        </Form>
      </div>
    </section>
  );
};

export default ContactForm;
