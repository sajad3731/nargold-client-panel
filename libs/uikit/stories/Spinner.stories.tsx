import type { Meta, StoryObj } from "@storybook/react-vite";

import { Spinner } from "@nargold/uikit";

const meta = {
  title: "Components/Spinner",
  component: Spinner,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <Spinner />,
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Spinner className="h-4 w-4" />
      <Spinner className="h-6 w-6" />
      <Spinner className="h-8 w-8" />
      <Spinner className="h-12 w-12" />
    </div>
  ),
};

export const WithText: Story = {
  render: () => (
    <div className="flex flex-col items-center gap-4">
      <Spinner />
      <p className="text-sm text-muted-foreground">در حال پردازش تراکنش...</p>
    </div>
  ),
};

export const TradingLoading: Story = {
  render: () => (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Spinner className="h-5 w-5" />
        <span className="text-sm">در حال ثبت سفارش...</span>
      </div>
      <div className="flex items-center gap-3">
        <Spinner className="h-5 w-5" />
        <span className="text-sm">در حال تأیید تراکنش...</span>
      </div>
      <div className="flex items-center gap-3">
        <Spinner className="h-5 w-5" />
        <span className="text-sm">در حال بارگذاری قیمت‌ها...</span>
      </div>
    </div>
  ),
};
