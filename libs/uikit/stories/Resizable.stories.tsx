import type { Meta, StoryObj } from "@storybook/react-vite";

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@nargold/uikit";

const meta = {
  title: "Components/Resizable",
  component: ResizablePanelGroup,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    direction: {
      control: "select",
      options: ["horizontal", "vertical"],
      description: "Resize direction",
      defaultValue: "horizontal",
    },
  },
} satisfies Meta<typeof ResizablePanelGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    direction: "horizontal",
  },
  render: (args) => (
    <ResizablePanelGroup {...args} className="max-w-md rounded-lg border">
      <ResizablePanel defaultSize={50}>
        <div className="flex h-[200px] items-center justify-center p-6">
          <span className="font-semibold">پنل ۱</span>
        </div>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel defaultSize={50}>
        <div className="flex h-[200px] items-center justify-center p-6">
          <span className="font-semibold">پنل ۲</span>
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  ),
};

export const TradingLayout: Story = {
  render: () => (
    <ResizablePanelGroup direction="horizontal" className="max-w-4xl rounded-lg border">
      <ResizablePanel defaultSize={30} minSize={20}>
        <div className="flex h-[300px] flex-col p-4">
          <h3 className="mb-4 font-semibold">لیست سفارش‌ها</h3>
          <div className="space-y-2">
            <div className="rounded border p-2">سفارش ۱</div>
            <div className="rounded border p-2">سفارش ۲</div>
            <div className="rounded border p-2">سفارش ۳</div>
          </div>
        </div>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel defaultSize={70}>
        <div className="flex h-[300px] flex-col p-4">
          <h3 className="mb-4 font-semibold">نمودار قیمت</h3>
          <div className="flex flex-1 items-center justify-center rounded bg-muted">
            <span className="text-muted-foreground">نمودار</span>
          </div>
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  ),
};

export const Vertical: Story = {
  render: () => (
    <ResizablePanelGroup direction="vertical" className="h-[300px] max-w-md rounded-lg border">
      <ResizablePanel defaultSize={50}>
        <div className="flex h-full items-center justify-center p-6">
          <span className="font-semibold">بالا</span>
        </div>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel defaultSize={50}>
        <div className="flex h-full items-center justify-center p-6">
          <span className="font-semibold">پایین</span>
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  ),
};
