import type { ReactNode } from "react";
import { FileSearch } from "lucide-react";

interface Props {
  icon?: ReactNode;
  description?: string;
  actionButtopn?: ReactNode;
}

const NoData = ({ icon, description, actionButtopn }: Props) => {
  return (
    <div className="flex w-full flex-col items-center gap-y-4 px-4 py-10">
      {icon ?? <FileSearch className="h-10 w-10 stroke-1 text-muted-foreground" />}
      <div className="text-center text-xs font-semibold text-foreground">
        {description ?? "موردی یافت نشد."}
      </div>
      {actionButtopn}
    </div>
  );
};

export default NoData;
