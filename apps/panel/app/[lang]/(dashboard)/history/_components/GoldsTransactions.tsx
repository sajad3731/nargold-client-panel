import { useState, type ReactNode } from "react";
import { ArrowDownLeft, ArrowUpRight, ChevronLeft } from "lucide-react";

import { Button, pressable } from "@nargold/uikit";

import { DrawerOrModal } from "@/components/drawer-or-modal";
import StatefulText from "@/components/stateful-text/StatefulText";
import { useIsMobile } from "@/lib/hooks/useIsMobile";

import GoldTransactionsEmptyState from "./GoldTransactionsEmptyState";

const GoldsTransactionsHistory = () => {
  const isMobile = useIsMobile();
  // TODO: drive this from the API once gold transactions are available
  const hasTransactions = false;

  if (!hasTransactions) {
    return <GoldTransactionsEmptyState />;
  }

  return <>{isMobile ? <Mobile /> : <Desktop isLoading={false} />}</>;
};

export default GoldsTransactionsHistory;

const GoldsTransactionsTableHeader = [
  { id: "1", title: "نوع تراکنش", position: "justify-start" },
  { id: "2", title: "بابت", position: "justify-center", width: "w-[110px]" },
  { id: "3", title: "مقدار ", position: "justify-center" },
  { id: "4", title: "موجودی پس از تراکنش", position: "justify-center" },
  { id: "5", title: "وضعیت", position: "justify-center" },
  { id: "6", title: "تاریخ", position: "justify-center", width: "w-[90px]" },
  { id: "7", title: "جزییات", width: "w-[50px]", position: "justify-end" },
];

const Desktop = ({ isLoading }: { isLoading: boolean }) => {
  const [isGoldsTransactionsHistoryModalOpen, setIsGoldsTransactionsHistoryModalOpen] =
    useState(false);

  const closeGoldsTransactionsHistoryModal = () => {
    setIsGoldsTransactionsHistoryModalOpen(false);
  };

  return (
    <>
      <div className="w-full">
        {/* -------table-header---------------------- */}
        <div className="mt-4 flex w-full items-center gap-x-3 py-4">
          {GoldsTransactionsTableHeader.map((item) => (
            <div
              key={item.id}
              className={`${item.width ?? "flex-1"} flex shrink-0 items-center gap-x-1 ${item.position}`}
            >
              <div className="text-sm font-medium text-muted-foreground">{item.title}</div>
            </div>
          ))}
        </div>
        {/* -------table-body---------------------- */}
        {isLoading ? (
          <GoldsTransactionsHistoryDesktopLoading />
        ) : (
          <div className="w-full">
            {[].map((item) => {
              // const status = fiatStatusBadge(deposit.deposit_status_type);
              return (
                <div
                  key={item}
                  className="flex w-full cursor-pointer items-center gap-x-3 border-b border-border py-10 last:border-none"
                  {...pressable(() => {
                    setIsGoldsTransactionsHistoryModalOpen(true);
                  })}
                >
                  <div className="flex flex-1 items-center gap-x-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sidebar-accent">
                      {item % 2 === 0 ? (
                        <ArrowUpRight className="h-5! w-5! text-destructive" />
                      ) : (
                        <ArrowDownLeft className="h-5! w-5! text-success" />
                      )}
                    </div>
                    <div className="text-xs font-normal text-foreground">
                      {item % 2 === 0 ? "کاهش" : "افزایش"} موجودی طلا
                    </div>
                  </div>

                  <div className="w-[110px] text-center text-xs font-medium text-foreground">
                    پرداخت تحویل فیزیکی
                  </div>

                  <div className="flex flex-1 items-center justify-center gap-x-1">
                    <StatefulText className="text-xs font-medium text-foreground">1</StatefulText>
                    <div className="text-xs font-medium text-foreground">گرم</div>
                  </div>

                  <div className="flex flex-1 items-center justify-center gap-x-1">
                    <StatefulText className="text-xs font-medium text-foreground">1</StatefulText>
                    <div className="text-xs font-medium text-foreground">گرم</div>
                  </div>

                  <div className="flex flex-1 items-center justify-center">
                    <div
                      className={`rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium ${item % 2 !== 0 ? "text-success" : "text-destructive"}`}
                    >
                      {item % 2 !== 0 ? "واریز به صندوق طلا" : "برداشت از صندوق طلا"}
                    </div>
                  </div>

                  <div className="w-[90px] text-center text-xs font-medium text-muted-foreground">
                    ۱۴۰۴/۱۱/۲۱ | ۲:۴۹
                  </div>

                  <div className="flex w-[50px] shrink-0 items-center justify-end">
                    <ChevronLeft className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <GoldsTransactionsHistoryModal
        isOpen={isGoldsTransactionsHistoryModalOpen}
        onClose={closeGoldsTransactionsHistoryModal}
      />
    </>
  );
};

const GoldsTransactionsHistoryDesktopLoading = () => {
  return <div />;
};

const Mobile = () => {
  const [isGoldsTransactionsHistoryModalOpen, setIsGoldsTransactionsHistoryModalOpen] =
    useState(false);

  const closeGoldsTransactionsHistoryModal = () => {
    setIsGoldsTransactionsHistoryModalOpen(false);
  };
  return (
    <>
      <div className="w-full">
        {[].map((item) => (
          <div
            key={item}
            className="flex w-full items-center justify-between border-b border-border py-6 last:border-none"
            {...pressable(() => {
              setIsGoldsTransactionsHistoryModalOpen(true);
            })}
          >
            <div className="flex items-center gap-x-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sidebar-accent">
                {item % 2 === 0 ? (
                  <ArrowUpRight className="h-5! w-5! text-destructive" />
                ) : (
                  <ArrowDownLeft className="h-5! w-5! text-success" />
                )}
              </div>
              <div>
                <div className="text-sm font-bold text-foreground">
                  {item % 2 === 0 ? "کاهش" : "افزایش"} موجودی طلا
                </div>
                <div className="mt-1 flex flex-1 items-center gap-x-1">
                  <StatefulText className="text-xs font-medium text-foreground">1</StatefulText>
                  <div className="text-xs font-medium text-foreground">گرم</div>
                </div>
                <div className="mt-1 text-xs font-medium text-muted-foreground">۱۴۰۴/۱۱/۲۱</div>
              </div>
            </div>

            <div className="flex items-center gap-x-1">
              <div
                className={`rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium ${item % 2 !== 0 ? "text-success" : "text-destructive"}`}
              >
                {item % 2 !== 0 ? "واریز به صندوق طلا" : "برداشت از صندوق طلا"}
              </div>
              <ChevronLeft className="h-4 w-4 text-muted-foreground" />
            </div>
          </div>
        ))}
      </div>

      <GoldsTransactionsHistoryModal
        isOpen={isGoldsTransactionsHistoryModalOpen}
        onClose={closeGoldsTransactionsHistoryModal}
      />
    </>
  );
};

const GoldsTransactionsHistoryModal = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={onClose}
      title={<div className="text-xl font-bold text-primary">افزایش موجودی طلا</div>}
      showCloseButton={false}
      dialogContentClassName="lg:max-w-[370px]"
    >
      <div className="w-full">
        <div className="text-sm font-normal text-muted-foreground">
          خرید طلای آب شده به شماره فاکتور 48912
        </div>

        <div className="mt-6 w-full">
          <RowDetail title="مقدار">
            <div className="flex items-center gap-x-1">
              <StatefulText className="text-xs font-medium text-foreground">1</StatefulText>
              <div className="text-xs font-medium text-muted-foreground">گرم</div>
            </div>
          </RowDetail>

          <RowDetail title="کد">
            <div className="text-xs font-medium text-foreground">29548381</div>
          </RowDetail>

          <RowDetail title="تاریخ">
            <div className="text-xs font-medium text-muted-foreground">۱۴۰۴/۱۱/۲۱ | ۲:۴۹</div>
          </RowDetail>

          <RowDetail title="نوع تراکنش">
            <div className="text-xs font-medium text-success">واریز به صندوق طلا</div>
          </RowDetail>
        </div>

        <div className="mt-6 flex w-full items-center justify-center gap-x-2 rounded-lg bg-primary-foreground px-4 py-3">
          <div className="text-xs font-normal text-foreground">موجودی صندوق طلا بعد از تراکنش</div>
          <div className="flex items-center gap-x-1">
            <StatefulText className="text-xs font-medium text-foreground">1</StatefulText>
            <div className="text-xs font-medium text-muted-foreground">گرم</div>
          </div>
        </div>

        <Button variant="outline" className="mt-6 w-full" onClick={onClose}>
          بازگشت
        </Button>
      </div>
    </DrawerOrModal>
  );
};

const RowDetail = ({
  title,
  children,
  isVertical = false,
  titleClasName,
}: {
  title: string;
  children: ReactNode;
  isVertical?: boolean;
  titleClasName?: string;
}) => {
  return (
    <div
      className={`flex w-full items-center justify-between border-b border-muted py-2 last:border-none ${isVertical ? "flex-wrap gap-y-2" : "flex-row"}`}
    >
      <div className={`text-xs font-medium text-muted-foreground ${titleClasName}`}>{title}</div>
      <div>{children}</div>
    </div>
  );
};
