import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { Label, Switch } from "@nargold/uikit";

const meta = {
  title: "Components/Switch",
  component: Switch,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    checked: {
      control: "boolean",
      description: "Checked state",
      defaultValue: false,
    },
    defaultChecked: {
      control: "boolean",
      description: "Default checked state",
      defaultValue: false,
    },
    disabled: {
      control: "boolean",
      description: "Disable switch interaction",
      defaultValue: false,
    },
    required: {
      control: "boolean",
      description: "Required field",
      defaultValue: false,
    },
    onCheckedChange: {
      action: "checkedChanged",
      description: "Checked state change handler",
    },
  },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div className="flex items-center space-x-2 space-x-reverse">
      <Switch {...args} id="switch" />
      <Label htmlFor="switch">حالت تاریک</Label>
    </div>
  ),
  args: {
    checked: false,
    defaultChecked: false,
    disabled: false,
    required: false,
  },
};

export const Checked: Story = {
  render: () => {
    const [checked, setChecked] = useState(true);
    return (
      <div className="flex items-center gap-2">
        <Switch id="checked-switch" checked={checked} onCheckedChange={setChecked} />
        <Label htmlFor="checked-switch">معاملات خودکار فعال</Label>
      </div>
    );
  },
};

export const Disabled: Story = {
  render: () => (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Switch id="disabled" disabled />
        <Label htmlFor="disabled">غیرفعال</Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch id="disabled-checked" disabled checked />
        <Label htmlFor="disabled-checked">غیرفعال (فعال)</Label>
      </div>
    </div>
  ),
};

export const TradingSettings: Story = {
  render: () => {
    const [autoTrade, setAutoTrade] = useState(false);
    const [notifications, setNotifications] = useState(true);
    const [twoFactor, setTwoFactor] = useState(false);

    return (
      <div className="w-80 space-y-4">
        <div className="flex items-center justify-between">
          <Label htmlFor="auto-trade">معاملات خودکار</Label>
          <Switch id="auto-trade" checked={autoTrade} onCheckedChange={setAutoTrade} />
        </div>
        <div className="flex items-center justify-between">
          <Label htmlFor="notifications">اعلان‌ها</Label>
          <Switch id="notifications" checked={notifications} onCheckedChange={setNotifications} />
        </div>
        <div className="flex items-center justify-between">
          <Label htmlFor="two-factor">احراز هویت دو مرحله‌ای</Label>
          <Switch id="two-factor" checked={twoFactor} onCheckedChange={setTwoFactor} />
        </div>
      </div>
    );
  },
};
