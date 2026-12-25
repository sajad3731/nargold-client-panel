import type { ReactNode } from "react";
import { AlertTriangle } from "lucide-react";

import { Button } from "@nargold/uikit";

interface Props {
  title?: string;
  discription?: string;
  retryFunction?: () => void;
  image?: ReactNode;
  className?: string;
}

const ApiError = ({ title, discription, image, retryFunction, className }: Props) => {
  return (
    <div className={`flex w-full flex-col items-center p-4 ${className}`}>
      {image ?? <AlertTriangle className="h-10 w-10 text-muted-foreground" />}
      <div className="mt-4 text-center text-xs font-semibold text-foreground">
        {title ?? "خطای دریافت اطلاعات"}
      </div>
      <div className="mt-2 max-w-[250px] text-center text-xs font-medium text-muted-foreground">
        {discription ?? "دریافت اطلاعات با خطا مواجه شده است. لطفا دوباره تلاش کنید."}
      </div>
      {retryFunction && (
        <Button className="mt-4" onClick={retryFunction}>
          تلاش مجدد
        </Button>
      )}
    </div>
  );
};

export default ApiError;
